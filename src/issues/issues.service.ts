import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Issue, IssueDocument } from './schemas/issue.schema';
import { CreateIssueDto } from './dto/create-issue.dto';
import { UpdateIssueDto } from './dto/update-issue.dto';
import { IssueActivityService } from './activity/issue-activity.service';
import { IssueActivityType } from './activity/issue-activity.schema';
import { IssueCommentsService } from './comments/issue-comments.service';

const PERSON_FIELDS = 'name email';

@Injectable()
export class IssuesService {
  constructor(
    @InjectModel(Issue.name) private issueModel: Model<IssueDocument>,
    private readonly activityService: IssueActivityService,
    private readonly commentsService: IssueCommentsService,
  ) {}

  async create(projectId: string, reporterId: string, dto: CreateIssueDto) {
    const issue = await this.issueModel.create({
      projectId: new Types.ObjectId(projectId),
      tabId: new Types.ObjectId(dto.tabId),
      statusId: new Types.ObjectId(dto.statusId),
      title: dto.title,
      description: dto.description,
      imageUrls: dto.imageUrls ?? [],
      assigneeIds: (dto.assigneeIds ?? []).map((id) => new Types.ObjectId(id)),
      reporterId: new Types.ObjectId(reporterId),
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });

    await this.activityService.log({
      issueId: issue._id,
      projectId,
      actorId: reporterId,
      type: IssueActivityType.Created,
    });
    for (const assigneeId of dto.assigneeIds ?? []) {
      await this.activityService.log({
        issueId: issue._id,
        projectId,
        actorId: reporterId,
        type: IssueActivityType.Assigned,
        targetUserId: assigneeId,
      });
    }

    return issue.populate([
      { path: 'assigneeIds', select: PERSON_FIELDS },
      { path: 'reporterId', select: PERSON_FIELDS },
    ]);
  }

  findAllForProject(projectId: string, tabId?: string) {
    const filter: Record<string, unknown> = { projectId: new Types.ObjectId(projectId) };
    if (tabId) {
      filter.tabId = new Types.ObjectId(tabId);
    }
    return this.issueModel
      .find(filter)
      .sort({ createdAt: -1 })
      .populate('assigneeIds', PERSON_FIELDS)
      .populate('reporterId', PERSON_FIELDS)
      .exec();
  }

  async findOneOrThrow(issueId: string) {
    const issue = await this.issueModel
      .findById(issueId)
      .populate('assigneeIds', PERSON_FIELDS)
      .populate('reporterId', PERSON_FIELDS)
      .exec();
    if (!issue) {
      throw new NotFoundException('Issue not found');
    }
    return issue;
  }

  async update(issueId: string, actorId: string, dto: UpdateIssueDto) {
    const existing = await this.issueModel.findById(issueId).exec();
    if (!existing) {
      throw new NotFoundException('Issue not found');
    }

    const update: Record<string, unknown> = { ...dto };
    if (dto.tabId) update.tabId = new Types.ObjectId(dto.tabId);
    if (dto.statusId) update.statusId = new Types.ObjectId(dto.statusId);
    if (dto.assigneeIds) {
      update.assigneeIds = dto.assigneeIds.map((id) => new Types.ObjectId(id));
    }
    if (dto.dueDate !== undefined) {
      update.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    }

    const issue = await this.issueModel
      .findByIdAndUpdate(issueId, update, { new: true })
      .populate('assigneeIds', PERSON_FIELDS)
      .populate('reporterId', PERSON_FIELDS)
      .exec();
    if (!issue) {
      throw new NotFoundException('Issue not found');
    }

    await this.logChanges(existing, dto, actorId);

    return issue;
  }

  async remove(issueId: string) {
    const result = await this.issueModel.findByIdAndDelete(issueId).exec();
    if (!result) {
      throw new NotFoundException('Issue not found');
    }
    return { success: true };
  }

  getActivity(issueId: string) {
    return this.activityService.findForIssue(issueId);
  }

  getComments(issueId: string) {
    return this.commentsService.findForIssue(issueId);
  }

  addComment(issueId: string, projectId: string, authorId: string, body: string) {
    return this.commentsService.create(issueId, projectId, authorId, body);
  }

  private async logChanges(existing: IssueDocument, dto: UpdateIssueDto, actorId: string) {
    const issueId = existing._id;
    const projectId = existing.projectId;

    if (dto.statusId && dto.statusId !== existing.statusId.toString()) {
      await this.activityService.log({
        issueId,
        projectId,
        actorId,
        type: IssueActivityType.StatusChanged,
        meta: { fromStatusId: existing.statusId.toString(), toStatusId: dto.statusId },
      });
    }

    if (dto.assigneeIds) {
      const before = new Set(existing.assigneeIds.map((id) => id.toString()));
      const after = new Set(dto.assigneeIds);
      for (const id of after) {
        if (!before.has(id)) {
          await this.activityService.log({
            issueId,
            projectId,
            actorId,
            type: IssueActivityType.Assigned,
            targetUserId: id,
          });
        }
      }
      for (const id of before) {
        if (!after.has(id)) {
          await this.activityService.log({
            issueId,
            projectId,
            actorId,
            type: IssueActivityType.Unassigned,
            targetUserId: id,
          });
        }
      }
    }

    if (dto.dueDate !== undefined) {
      const before = existing.dueDate?.toISOString() ?? null;
      const after = dto.dueDate ?? null;
      if (before !== after) {
        await this.activityService.log({
          issueId,
          projectId,
          actorId,
          type: IssueActivityType.DueDateChanged,
          meta: { from: before, to: after },
        });
      }
    }

    const titleChanged = dto.title !== undefined && dto.title !== existing.title;
    const descriptionChanged =
      dto.description !== undefined && dto.description !== existing.description;
    if (titleChanged || descriptionChanged) {
      await this.activityService.log({
        issueId,
        projectId,
        actorId,
        type: IssueActivityType.Updated,
      });
    }
  }
}
