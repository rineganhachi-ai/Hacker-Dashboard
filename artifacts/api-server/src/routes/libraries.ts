import { Router, type IRouter } from "express";
import { db, librariesTable, insertLibrarySchema } from "@workspace/db";
import { eq, like, and, desc, or } from "drizzle-orm";

const router: IRouter = Router();

router.get("/libraries", async (req, res) => {
  try {
    const { tag, search } = req.query as { tag?: string; search?: string };

    let conditions: any[] = [];
    if (tag && tag !== "all") {
      conditions.push(like(librariesTable.tags, `%${tag}%`));
    }
    if (search) {
      conditions.push(
        or(
          like(librariesTable.name, `%${search}%`),
          like(librariesTable.description, `%${search}%`),
          like(librariesTable.tags, `%${search}%`),
          like(librariesTable.language, `%${search}%`)
        )
      );
    }

    const libs = await db.select().from(librariesTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(librariesTable.createdAt));
    
    res.json(libs);
  } catch (err) {
    req.log.error({ err }, "Failed to get libraries");
    res.status(500).json({ error: "Failed to get libraries" });
  }
});

router.post("/libraries", async (req, res) => {
  try {
    const parsed = insertLibrarySchema.safeParse({
      ...req.body,
      url: req.body.url ?? "",
      tags: req.body.tags ?? "",
    });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
      return;
    }

    const [lib] = await db.insert(librariesTable).values(parsed.data).returning();
    res.status(201).json(lib);
  } catch (err) {
    req.log.error({ err }, "Failed to create library");
    res.status(500).json({ error: "Failed to create library" });
  }
});

router.delete("/libraries/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }
    await db.delete(librariesTable).where(eq(librariesTable.id, id));
    res.json({ success: true, message: "Library entry deleted" });
  } catch (err) {
    req.log.error({ err }, "Failed to delete library");
    res.status(500).json({ error: "Failed to delete library" });
  }
});

export default router;
