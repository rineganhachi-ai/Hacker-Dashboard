import { Router, type IRouter } from "express";
import { db, notesTable, insertNoteSchema } from "@workspace/db";
import { eq, like, and, desc, or } from "drizzle-orm";

const router: IRouter = Router();

router.get("/notes", async (req, res) => {
  try {
    const { category, search } = req.query as {
      category?: string;
      search?: string;
    };

    let conditions: any[] = [];
    if (category && category !== "all") {
      conditions.push(eq(notesTable.category, category));
    }
    if (search) {
      conditions.push(
        or(
          like(notesTable.title, `%${search}%`),
          like(notesTable.content, `%${search}%`),
          like(notesTable.tags, `%${search}%`),
        ),
      );
    }

    const notes = await db
      .select()
      .from(notesTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(notesTable.isPinned), desc(notesTable.updatedAt));

    res.json(notes);
  } catch (err) {
    req.log.error({ err }, "Failed to get notes");
    res.status(500).json({ error: "Failed to get notes" });
  }
});

router.post("/notes", async (req, res) => {
  try {
    const parsed = insertNoteSchema.safeParse({
      ...req.body,
      tags: req.body.tags ?? "",
      isPinned: req.body.isPinned ?? false,
    });
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: "Invalid input", details: parsed.error.issues });
      return;
    }

    const [note] = await db.insert(notesTable).values(parsed.data).returning();
    res.status(201).json(note);
  } catch (err) {
    req.log.error({ err }, "Failed to create note");
    res.status(500).json({ error: "Failed to create note" });
  }
});

router.put("/notes/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }

    const updateData: Partial<{
      title: string;
      content: string;
      category: string;
      tags: string;
      isPinned: boolean;
      updatedAt: Date;
    }> = { updatedAt: new Date() };

    if (req.body.title !== undefined) updateData.title = req.body.title;
    if (req.body.content !== undefined) updateData.content = req.body.content;
    if (req.body.category !== undefined)
      updateData.category = req.body.category;
    if (req.body.tags !== undefined) updateData.tags = req.body.tags;
    if (req.body.isPinned !== undefined)
      updateData.isPinned = req.body.isPinned;

    const [note] = await db
      .update(notesTable)
      .set(updateData)
      .where(eq(notesTable.id, id))
      .returning();
    if (!note) {
      res.status(404).json({ error: "Note not found" });
      return;
    }
    res.json(note);
  } catch (err) {
    req.log.error({ err }, "Failed to update note");
    res.status(500).json({ error: "Failed to update note" });
  }
});

router.delete("/notes/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }
    await db.delete(notesTable).where(eq(notesTable.id, id));
    res.json({ success: true, message: "Note deleted" });
  } catch (err) {
    req.log.error({ err }, "Failed to delete note");
    res.status(500).json({ error: "Failed to delete note" });
  }
});

export default router;
