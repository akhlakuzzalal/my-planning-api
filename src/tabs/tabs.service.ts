import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Tab, TabDocument } from './schemas/tab.schema';
import { CreateTabDto } from './dto/create-tab.dto';
import { UpdateTabDto } from './dto/update-tab.dto';
import { Issue, IssueDocument } from '../issues/schemas/issue.schema';
import { IssueActivity, IssueActivityDocument } from '../issues/activity/issue-activity.schema';
import { IssueComment, IssueCommentDocument } from '../issues/comments/issue-comment.schema';

@Injectable()
export class TabsService {
  constructor(
    @InjectModel(Tab.name) private tabModel: Model<TabDocument>,
    @InjectModel(Issue.name) private issueModel: Model<IssueDocument>,
    @InjectModel(IssueActivity.name) private issueActivityModel: Model<IssueActivityDocument>,
    @InjectModel(IssueComment.name) private issueCommentModel: Model<IssueCommentDocument>,
  ) {}

  create(projectId: string, dto: CreateTabDto) {
    return this.tabModel.create({
      projectId: new Types.ObjectId(projectId),
      name: dto.name,
      order: dto.order ?? 0,
    });
  }

  findAllForProject(projectId: string) {
    return this.tabModel
      .find({ projectId: new Types.ObjectId(projectId) })
      .sort({ order: 1, createdAt: 1 })
      .exec();
  }

  async update(tabId: string, dto: UpdateTabDto) {
    const tab = await this.tabModel.findByIdAndUpdate(tabId, dto, { new: true }).exec();
    if (!tab) {
      throw new NotFoundException('Tab not found');
    }
    return tab;
  }

  async remove(tabId: string) {
    const tab = await this.tabModel.findById(tabId).exec();
    if (!tab) {
      throw new NotFoundException('Tab not found');
    }

    const issueIds = await this.issueModel
      .find({ tabId: tab._id })
      .distinct('_id')
      .exec();

    await this.issueActivityModel.deleteMany({ issueId: { $in: issueIds } }).exec();
    await this.issueCommentModel.deleteMany({ issueId: { $in: issueIds } }).exec();
    await this.issueModel.deleteMany({ tabId: tab._id }).exec();
    await this.tabModel.deleteOne({ _id: tab._id }).exec();

    return { success: true };
  }
}
