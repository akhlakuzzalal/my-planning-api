import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project, ProjectDocument, ProjectRole } from './schemas/project.schema';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { UsersService } from '../users/users.service';
import { Tab, TabDocument } from '../tabs/schemas/tab.schema';
import { Status, StatusDocument } from '../statuses/schemas/status.schema';
import { Issue, IssueDocument } from '../issues/schemas/issue.schema';
import { IssueActivity, IssueActivityDocument } from '../issues/activity/issue-activity.schema';
import { IssueComment, IssueCommentDocument } from '../issues/comments/issue-comment.schema';

const MANAGE_MEMBER_ROLES = [ProjectRole.Owner, ProjectRole.Admin];

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
    @InjectModel(Tab.name) private tabModel: Model<TabDocument>,
    @InjectModel(Status.name) private statusModel: Model<StatusDocument>,
    @InjectModel(Issue.name) private issueModel: Model<IssueDocument>,
    @InjectModel(IssueActivity.name) private issueActivityModel: Model<IssueActivityDocument>,
    @InjectModel(IssueComment.name) private issueCommentModel: Model<IssueCommentDocument>,
    private readonly usersService: UsersService,
  ) {}

  create(userId: string, dto: CreateProjectDto) {
    return this.projectModel.create({
      name: dto.name,
      description: dto.description,
      members: [{ userId: new Types.ObjectId(userId), role: ProjectRole.Owner }],
    });
  }

  findAllForUser(userId: string) {
    return this.projectModel
      .find({ 'members.userId': new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOneOrThrow(projectId: string) {
    const project = await this.projectModel.findById(projectId).exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  async findMembers(projectId: string) {
    const project = await this.projectModel
      .findById(projectId)
      .populate('members.userId', 'name email')
      .exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project.members;
  }

  async update(projectId: string, dto: UpdateProjectDto) {
    const project = await this.projectModel
      .findByIdAndUpdate(projectId, dto, { new: true })
      .exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return project;
  }

  async remove(projectId: string) {
    const project = await this.projectModel.findById(projectId).exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const id = project._id;
    await this.issueActivityModel.deleteMany({ projectId: id }).exec();
    await this.issueCommentModel.deleteMany({ projectId: id }).exec();
    await this.issueModel.deleteMany({ projectId: id }).exec();
    await this.tabModel.deleteMany({ projectId: id }).exec();
    await this.statusModel.deleteMany({ projectId: id }).exec();
    await this.projectModel.deleteOne({ _id: id }).exec();

    return { success: true };
  }

  async addMember(projectId: string, requesterId: string, email: string, role: ProjectRole) {
    const requesterRole = await this.getRole(projectId, requesterId);
    this.assertCanManageMembers(requesterRole, role);

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('No user found with that email');
    }

    const project = await this.findOneOrThrow(projectId);
    const alreadyMember = project.members.some((m) => m.userId.equals(user._id));
    if (alreadyMember) {
      throw new ConflictException('This user is already a member of the project');
    }

    project.members.push({ userId: user._id, role });
    await project.save();
    return this.findMembers(projectId);
  }

  async updateMemberRole(
    projectId: string,
    requesterId: string,
    targetUserId: string,
    role: ProjectRole,
  ) {
    const requesterRole = await this.getRole(projectId, requesterId);
    this.assertCanManageMembers(requesterRole, role);

    const project = await this.findOneOrThrow(projectId);
    const member = project.members.find((m) => m.userId.equals(targetUserId));
    if (!member) {
      throw new NotFoundException('This user is not a member of the project');
    }

    if (member.role === ProjectRole.Owner && role !== ProjectRole.Owner) {
      this.assertNotLastOwner(project.members);
    }

    member.role = role;
    await project.save();
    return this.findMembers(projectId);
  }

  async removeMember(projectId: string, requesterId: string, targetUserId: string) {
    const requesterRole = await this.getRole(projectId, requesterId);
    if (!requesterRole || !MANAGE_MEMBER_ROLES.includes(requesterRole)) {
      throw new ForbiddenException('Only owners and admins can remove members');
    }

    const project = await this.findOneOrThrow(projectId);
    const member = project.members.find((m) => m.userId.equals(targetUserId));
    if (!member) {
      throw new NotFoundException('This user is not a member of the project');
    }

    if (member.role === ProjectRole.Owner) {
      this.assertNotLastOwner(project.members);
    }

    project.members = project.members.filter((m) => !m.userId.equals(targetUserId));
    await project.save();
    return this.findMembers(projectId);
  }

  private assertNotLastOwner(members: Project['members']) {
    const ownerCount = members.filter((m) => m.role === ProjectRole.Owner).length;
    if (ownerCount <= 1) {
      throw new ConflictException('A project must have at least one owner');
    }
  }

  private assertCanManageMembers(
    requesterRole: ProjectRole | null,
    targetRole: ProjectRole,
  ) {
    if (!requesterRole || !MANAGE_MEMBER_ROLES.includes(requesterRole)) {
      throw new ForbiddenException('Only owners and admins can manage members');
    }
    if (targetRole === ProjectRole.Owner && requesterRole !== ProjectRole.Owner) {
      throw new ForbiddenException('Only an owner can grant the owner role');
    }
  }

  async getRole(projectId: string, userId: string): Promise<ProjectRole | null> {
    if (!Types.ObjectId.isValid(projectId)) return null;
    const project = await this.projectModel.findById(projectId).exec();
    if (!project) return null;
    const id = new Types.ObjectId(userId);
    const member = project.members.find((m) => m.userId.equals(id));
    return member?.role ?? null;
  }

  async assertMember(projectId: string, userId: string) {
    const role = await this.getRole(projectId, userId);
    if (!role) {
      throw new ForbiddenException('You are not a member of this project');
    }
    return role;
  }
}
