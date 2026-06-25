export abstract class AppError extends Error {
  abstract readonly statusCode: number;
  abstract readonly clientMessage: string;
}

export class PasswordDoNotMatchError extends AppError {
  readonly statusCode = 400;
  readonly clientMessage = "Passwords do not match";
  constructor() {
    super("Passwords do not match");
  }
}

export class EmailAlreadyExistsError extends AppError {
  readonly statusCode = 409;
  readonly clientMessage = "E-mail já cadastrado";
  constructor() {
    super("Email already exists");
  }
}

export class InvalidMarketingPreferredChannelError extends AppError {
  readonly statusCode = 400;
  readonly clientMessage = "Invalid marketing preferred channel";
  constructor() {
    super("Invalid marketing preferred channel");
  }
}

export class UserCreationError extends AppError {
  readonly statusCode = 500;
  readonly clientMessage = "Erro ao criar usuário";
  constructor() {
    super("Error creating user");
  }
}
