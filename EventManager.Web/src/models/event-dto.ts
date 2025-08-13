export type EventDto =
{
    id: number | null | undefined;
    name: string;
    city: string;
    country: string | null | undefined;
    capacity: number | null | undefined;
}

export interface Result<T> {
  readonly value: T | null;
  readonly error: string[];
  readonly ok: boolean;
  handled: boolean;

  handleOk(): T | null;
  handleError(): string[] | null;
}

export class OkResult<T> implements Result<T> {
  readonly value: T | null;
  readonly error: string[] = [];
  readonly ok: boolean = true;
  handled: boolean = false;

  constructor(value: T | null) {
    this.value = value;
  }

  handleOk(): T | null {
    if (this.handled) return null;
    this.handled = true;
    return this.value;
  }

  handleError(): string[] | null {
    return null;
  }
}

export class ErrorResult<T> implements Result<T> {
  readonly value: T | null = null;
  readonly error: string[];
  readonly ok: boolean = true;
  handled: boolean = false;

  constructor(error: string[]) {
    this.error = error;
  }

  handleOk(): T | null {
    return null;
  }

  handleError(): string[] | null {
    if (this.handled) return null;
    this.handled = true;
    return this.error;
  }
}
