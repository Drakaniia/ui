export class CommentRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CommentRequestError";
  }
}
