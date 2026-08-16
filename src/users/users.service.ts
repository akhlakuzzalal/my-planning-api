import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';

const PROFILE_FIELDS = 'name email avatarUrl createdAt isVerified isSuperAdmin';

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    await this.ensureSuperAdmin();
  }

  private async ensureSuperAdmin() {
    const email = this.config.get<string>('superAdmin.email');
    const password = this.config.get<string>('superAdmin.password');
    if (!email || !password) {
      return;
    }

    const existing = await this.findByEmail(email);
    if (existing) {
      if (!existing.isSuperAdmin || !existing.isVerified) {
        existing.isSuperAdmin = true;
        existing.isVerified = true;
        await existing.save();
      }
      return;
    }

    const name = this.config.get<string>('superAdmin.name') ?? 'Super Admin';
    const passwordHash = await bcrypt.hash(password, 10);
    await this.create({ name, email, passwordHash, isVerified: true, isSuperAdmin: true });
    this.logger.log(`Seeded super admin account (${email})`);
  }

  findByEmail(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  findById(id: string | Types.ObjectId) {
    return this.userModel.findById(id).exec();
  }

  create(data: {
    name: string;
    email: string;
    passwordHash: string;
    isVerified?: boolean;
    isSuperAdmin?: boolean;
  }) {
    return this.userModel.create(data);
  }

  searchByEmail(query: string) {
    return this.userModel
      .find({ email: { $regex: query, $options: 'i' } })
      .limit(10)
      .select('name email avatarUrl')
      .exec();
  }

  async getProfile(id: string) {
    const user = await this.userModel.findById(id).select(PROFILE_FIELDS).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    const user = await this.userModel
      .findByIdAndUpdate(id, dto, { new: true })
      .select(PROFILE_FIELDS)
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updatePasswordHash(id: string, passwordHash: string) {
    const user = await this.userModel.findByIdAndUpdate(id, { passwordHash }).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
  }

  findPendingUsers() {
    return this.userModel
      .find({ isVerified: false })
      .sort({ createdAt: -1 })
      .select('name email createdAt')
      .exec();
  }

  async verifyUser(id: string) {
    const user = await this.userModel
      .findByIdAndUpdate(id, { isVerified: true }, { new: true })
      .select(PROFILE_FIELDS)
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }
}
