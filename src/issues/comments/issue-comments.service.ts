import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { IssueComment, IssueCommentDocument } from './issue-comment.schema';

const AUTHOR_FIELDS = 'name email';

@Injectable()
export class IssueCommentsService {
  constructor(
    @InjectModel(IssueComment.name) private commentModel: Model<IssueCommentDocument>,
  ) {}

  create(issueId: string, projectId: string, authorId: string, body: string) {
    return this.commentModel
      .create({
        issueId: new Types.ObjectId(issueId),
        projectId: new Types.ObjectId(projectId),
        authorId: new Types.ObjectId(authorId),
        body,
      })
      .then((comment) => comment.populate('authorId', AUTHOR_FIELDS));
  }

  findForIssue(issueId: string) {
    return this.commentModel
      .find({ issueId: new Types.ObjectId(issueId) })
      .sort({ createdAt: 1 })
      .populate('authorId', AUTHOR_FIELDS)
      .exec();
  }
}
