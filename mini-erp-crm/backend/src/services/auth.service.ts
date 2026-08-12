import { prisma } from '../config/database';
import { LoginInput } from '../validators/auth.validator';
import { comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { UnauthorizedError, NotFoundError } from '../utils/errors';
import { AuthUser } from '../types';
import { Role } from '../types/enums';

export class AuthService {
  static async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await comparePassword(input.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as Role,
    };

    const token = generateToken(authUser);

    return {
      token,
      user: authUser,
    };
  }

  static async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User account not found');
    }

    return user;
  }
}
