import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type IssueCommentDocument = HydratedDocument<IssueComment>;

@Schema({ timestamps: true })
export class IssueComment {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Issue', required: true, index: true })
  issueId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Project', required: true, index: true })
  projectId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  authorId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  body: string;
}

export const IssueCommentSchema = SchemaFactory.createForClass(IssueComment);
