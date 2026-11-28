import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

const COMMON_PASSWORDS = new Set([
  'password1234', 'password12345', '123456789012', 'qwertyuiopas', 'iloveyou1234',
  'administrator', 'welcome12345', 'letmein12345', 'changeme1234', 'quickcart123',
  'passwordpassword', '1234567890123', 'abc123456789', 'qwerty123456', 'password123!',
]);

export function passwordProblems(password: string, username?: string): string[] {
  const problems: string[] = [];
  if (typeof password !== 'string' || password.length < 12) {
    problems.push('password must be at least 12 characters long.');
  }
  if (typeof password === 'string' && password.length > 72) {
    problems.push('password must be at most 72 characters long.');
  }
  if (typeof password === 'string' && COMMON_PASSWORDS.has(password.toLowerCase())) {
    problems.push('password is too common.');
  }
  if (
    username &&
    typeof password === 'string' &&
    password.toLowerCase().includes(username.toLowerCase())
  ) {
    problems.push('password must not contain the username.');
  }
  return problems;
}

export function IsStrongPassword(usernameField?: string, options?: ValidationOptions) {
  return (object: object, propertyName: string) =>
    registerDecorator({
      name: 'isStrongPassword',
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          const username = usernameField ? (args.object as any)[usernameField] : undefined;
          return passwordProblems(value as string, username).length === 0;
        },
        defaultMessage(args: ValidationArguments) {
          const username = usernameField ? (args.object as any)[usernameField] : undefined;
          return passwordProblems(args.value, username).join(' ');
        },
      },
    });
}
