import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Status, StatusDocument } from './schemas/status.schema';
import { CreateStatusDto } from './dto/create-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class StatusesService {
  constructor(@InjectModel(Status.name) private statusModel: Model<StatusDocument>) {}

  create(projectId: string, dto: CreateStatusDto) {
    return this.statusModel.create({
      projectId: new Types.ObjectId(projectId),
      name: dto.name,
      color: dto.color,
      order: dto.order ?? 0,
    });
  }

  findAllForProject(projectId: string) {
    return this.statusModel
      .find({ projectId: new Types.ObjectId(projectId) })
      .sort({ order: 1, createdAt: 1 })
      .exec();
  }

  async update(statusId: string, dto: UpdateStatusDto) {
    const status = await this.statusModel
      .findByIdAndUpdate(statusId, dto, { new: true })
      .exec();
    if (!status) {
      throw new NotFoundException('Status not found');
    }
    return status;
  }

  async remove(statusId: string) {
    const result = await this.statusModel.findByIdAndDelete(statusId).exec();
    if (!result) {
      throw new NotFoundException('Status not found');
    }
    return { success: true };
  }

  async reorder(projectId: string, orderedIds: string[]) {
    await Promise.all(
      orderedIds.map((id, index) =>
        this.statusModel
          .updateOne(
            { _id: id, projectId: new Types.ObjectId(projectId) },
            { order: index },
          )
          .exec(),
      ),
    );
    return this.findAllForProject(projectId);
  }
}
