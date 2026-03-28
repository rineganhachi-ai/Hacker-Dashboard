import { Router, type IRouter } from "express";
import { db, filesTable } from "@workspace/db";
import { eq, like, and, desc, or } from "drizzle-orm";

const router: IRouter = Router();

const MAX_SIZE = 2 * 1024 * 1024; // 2MB limit per file

// GET /files — list all files (no content, just metadata)
router.get("/files", async (req, res) => {
  try {
    const { folder, search } = req.query as { folder?: string; search?: string };
    let conditions: any[] = [];

    if (folder && folder !== "all") {
      conditions.push(eq(filesTable.folder, folder));
    }
    if (search) {
      conditions.push(like(filesTable.name, `%${search}%`));
    }

    const files = await db
      .select({
        id: filesTable.id,
        name: filesTable.name,
        folder: filesTable.folder,
        mimeType: filesTable.mimeType,
        size: filesTable.size,
        createdAt: filesTable.createdAt,
      })
      .from(filesTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(filesTable.createdAt));

    res.json(files);
  } catch (err) {
    req.log.error({ err }, "Failed to list files");
    res.status(500).json({ error: "Gagal mengambil daftar file" });
  }
});

// GET /files/:id/content — download file content
router.get("/files/:id/content", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return void res.status(400).json({ error: "ID tidak valid" });

    const [file] = await db.select().from(filesTable).where(eq(filesTable.id, id));
    if (!file) return void res.status(404).json({ error: "File tidak ditemukan" });

    res.json({ content: file.content, name: file.name, mimeType: file.mimeType });
  } catch (err) {
    req.log.error({ err }, "Failed to get file content");
    res.status(500).json({ error: "Gagal mengambil konten file" });
  }
});

// POST /files — upload new file
router.post("/files", async (req, res) => {
  try {
    const { name, folder = "/", mimeType = "text/plain", content } = req.body;

    if (!name || content === undefined) {
      return void res.status(400).json({ error: "name dan content wajib diisi" });
    }

    const size = Buffer.byteLength(content, "utf8");
    if (size > MAX_SIZE) {
      return void res.status(413).json({ error: `File terlalu besar. Maksimum 2MB (ukuran sekarang: ${(size / 1024).toFixed(1)}KB)` });
    }

    const [file] = await db
      .insert(filesTable)
      .values({ name, folder, mimeType, size, content })
      .returning({
        id: filesTable.id,
        name: filesTable.name,
        folder: filesTable.folder,
        mimeType: filesTable.mimeType,
        size: filesTable.size,
        createdAt: filesTable.createdAt,
      });

    res.status(201).json(file);
  } catch (err) {
    req.log.error({ err }, "Failed to upload file");
    res.status(500).json({ error: "Gagal menyimpan file" });
  }
});

// PUT /files/:id — rename or move file
router.put("/files/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return void res.status(400).json({ error: "ID tidak valid" });

    const { name, folder } = req.body;
    const update: Record<string, any> = {};
    if (name) update.name = name;
    if (folder) update.folder = folder;

    if (Object.keys(update).length === 0) {
      return void res.status(400).json({ error: "Tidak ada perubahan" });
    }

    const [file] = await db
      .update(filesTable)
      .set(update)
      .where(eq(filesTable.id, id))
      .returning({
        id: filesTable.id,
        name: filesTable.name,
        folder: filesTable.folder,
        mimeType: filesTable.mimeType,
        size: filesTable.size,
        createdAt: filesTable.createdAt,
      });

    if (!file) return void res.status(404).json({ error: "File tidak ditemukan" });
    res.json(file);
  } catch (err) {
    req.log.error({ err }, "Failed to update file");
    res.status(500).json({ error: "Gagal mengupdate file" });
  }
});

// DELETE /files/:id
router.delete("/files/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return void res.status(400).json({ error: "ID tidak valid" });

    await db.delete(filesTable).where(eq(filesTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete file");
    res.status(500).json({ error: "Gagal menghapus file" });
  }
});

export default router;
