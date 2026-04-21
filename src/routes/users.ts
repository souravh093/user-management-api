import { Router, Request, Response } from "express";
import { query } from "../db/connection";
import { User, CreateUserInput, UpdateUserInput, ApiResponse } from "../types";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const users = await query<User>(
      `SELECT id, name, email, role, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`,
    );

    const response: ApiResponse<User[]> = {
      success: true,
      data: users,
      message: `${users.length} users found`,
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching users:", error);
    const response: ApiResponse<null> = {
      success: false,
      error: "Failed to fetch users",
    };
    res.status(500).json(response);
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;

    const users = await query<User>(
      `SELECT id, name, email, role, created_at, updated_at
       FROM users
       WHERE id = $1`,
      [id],
    );

    if (users.length === 0) {
      const response: ApiResponse<null> = {
        success: false,
        error: `User with id ${id} not found`,
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<User> = {
      success: true,
      data: users[0],
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ success: false, error: "Failed to fetch user" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, email, role = "developer" }: CreateUserInput = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        error: "name and email are required",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email format",
      });
    }

    const users = await query<User>(
      `INSERT INTO users (name, email, role)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, role],
    );

    const response: ApiResponse<User> = {
      success: true,
      data: users[0],
      message: "User created successfully",
    };

    res.status(201).json(response);
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "23505"
    ) {
      return res.status(409).json({
        success: false,
        error: "Email already exists",
      });
    }
    console.error("Error creating user:", error);
    res.status(500).json({ success: false, error: "Failed to create user" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    const updates: UpdateUserInput = req.body;

    const fields: string[] = [];
    const values: (string | number)[] = [];
    let paramIndex = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(updates.name);
    }
    if (updates.email !== undefined) {
      fields.push(`email = $${paramIndex++}`);
      values.push(updates.email);
    }
    if (updates.role !== undefined) {
      fields.push(`role = $${paramIndex++}`);
      values.push(updates.role);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        error: "No fields to update",
      });
    }

    fields.push(`updated_at = NOW()`);

    values.push(parseInt(id, 10));

    const users = await query<User>(
      `UPDATE users
       SET ${fields.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, name, email, role, created_at, updated_at`,
      values,
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: `User with id ${id} not found`,
      });
    }

    res.json({ success: true, data: users[0], message: "User updated" });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ success: false, error: "Failed to update user" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;

    const users = await query<User>(
      `DELETE FROM users
       WHERE id = $1
       RETURNING id, name, email`,
      [id],
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: `User with id ${id} not found`,
      });
    }

    res.json({
      success: true,
      message: `User "${users[0].name}" deleted successfully`,
      data: users[0],
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ success: false, error: "Failed to delete user" });
  }
});

export default router;
