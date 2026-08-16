import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { IssueActivity, IssueActivityDocument, IssueActivityType } from './issue-activity.schema';

interface LogParams {
  issueId: string | Types.ObjectId;
  projectId: string | Types.ObjectId;
  type: IssueActivityType;
  actorId: string | Types.ObjectId;
  targetUserId?: string | Types.ObjectId;
  meta?: Record<string, unknown>;
}

const ACTOR_FIELDS = 'name email';

@Injectable()
export class IssueActivityService {
  constructor(
    @InjectModel(IssueActivity.name) private activityModel: Model<IssueActivityDocument>,
  ) {}

  log(params: LogParams) {
    return this.activityModel.create({
      issueId: new Types.ObjectId(params.issueId),
      projectId: new Types.ObjectId(params.projectId),
      type: params.type,
      actorId: new Types.ObjectId(params.actorId),
      targetUserId: params.targetUserId ? new Types.ObjectId(params.targetUserId) : undefined,
      meta: params.meta,
    });
  }

  findForIssue(issueId: string) {
    return this.activityModel
      .find({ issueId: new Types.ObjectId(issueId) })
      .sort({ createdAt: 1 })
      .populate('actorId', ACTOR_FIELDS)
      .populate('targetUserId', ACTOR_FIELDS)
      .exec();
  }
}
