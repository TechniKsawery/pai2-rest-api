import express, { type Request, type Response } from "express";
import { StatusCodes } from "http-status-codes";

let todos = [
  {
    id:1,
    todo: "Do Homework"
  },
  {
    id:2,
    todo: "Clean Room"
  }
]

export const todosController = express.Router();

todosController.get("/", (req: Request, res: Response) => {
	res.status(StatusCodes.OK).send(todos);
});

todosController.post("/", (req: Request, res: Response) => {
	const todo = req.body?.todo;
	if (typeof todo !== "string" || !todo.trim()) {
		res
			.status(StatusCodes.BAD_REQUEST)
			.json({ message: "field 'todo' is required" });
		return;
	}
	const id = Math.max(0, ...todos.map((ele) => ele.id)) + 1;
	todos.push({ id, todo: todo.trim() });
	res.status(StatusCodes.CREATED).send(todos);
});

todosController.delete("/:id", (req: Request, res: Response) => {
	const id = Number(req.params.id);
	if (!todos.some((ele) => ele.id === id)) {
		res.status(StatusCodes.NOT_FOUND).json({ message: "to do not found" });
		return;
	}
	todos = todos.filter((ele) => ele.id !== id);
	res.status(StatusCodes.OK).json({ message: "to do deleted" });
});

todosController.patch("/:id", (req: Request, res: Response) => {
	const todo = req.body?.todo;
	if (typeof todo !== "string" || !todo.trim()) {
		res
			.status(StatusCodes.BAD_REQUEST)
			.json({ message: "field 'todo' is required" });
		return;
	}
	const found = todos.find((ele) => ele.id === Number(req.params.id));
	if (!found) {
		res.status(StatusCodes.NOT_FOUND).json({ message: "to do not found" });
		return;
	}
	found.todo = todo.trim();
	res.status(StatusCodes.OK).json(found);
});
