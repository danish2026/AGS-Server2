import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { Employees } from "../../EMPLOYEES/employees.entity";
import {
  DataResponseDto,
  PaginatedDataResponseDto,
} from "../../shared/dto/data-response-dto";
import { getErrorMessage } from "../../shared/helpers/errorMessage";
import { Tickets } from "../TICKET/tickets.entity";
import {
  CreateTicketCommentDto,
  QueryTicketCommentDto,
} from "./dto/ticket_comments.dto";
import { TicketComments } from "./ticket_comments.entity";

@Injectable()
export class TicketCommentsService {
  constructor(
    @Inject("TicketCommentsRepository")
    private readonly ticketCommentsRepository: typeof TicketComments
  ) {}

  async create(createDto: CreateTicketCommentDto) {
    try {
      // If this is a reply, validate that parent comment exists
      if (createDto.parent_comment_id) {
        const parentComment = await this.ticketCommentsRepository.findByPk(
          createDto.parent_comment_id
        );
        if (!parentComment) {
          throw new NotFoundException("Parent comment not found");
        }
      }

      const comment = await this.ticketCommentsRepository.create(createDto);

      // Return the created comment with associations
      const createdComment = await this.ticketCommentsRepository.findByPk(
        comment.comment_id,
        {
          include: [
            { model: Employees },
            { model: Tickets, as: "ticket" },
            { model: TicketComments, as: "parentComment" },
          ],
        }
      );

      return new DataResponseDto(
        createdComment,
        true,
        "Comment created successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findAll(query: QueryTicketCommentDto) {
    try {
      const { take, skip, order, search, page, ...filters } = query;
      const where: any = { ...filters };

      // Optionally add search logic here if needed

      const { rows, count } =
        await this.ticketCommentsRepository.findAndCountAll({
          where,
          limit: take,
          offset: skip,
          order: [["timestamp", order]],
          include: [
            { model: Employees },
            { model: Tickets, as: "ticket" },
            { model: TicketComments, as: "parentComment" },
            { model: TicketComments, as: "replies" },
          ],
        });

      return new PaginatedDataResponseDto(
        rows,
        true,
        "Comments retrieved successfully",
        count,
        rows.length,
        take,
        page
      );
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findOne(id: string) {
    try {
      const comment = await this.ticketCommentsRepository.findByPk(id, {
        include: [
          { model: Employees },
          { model: Tickets, as: "ticket" },
          { model: TicketComments, as: "parentComment" },
          { model: TicketComments, as: "replies" },
        ],
      });
      if (!comment) throw new NotFoundException("Comment not found");
      return new DataResponseDto(
        comment,
        true,
        "Comment retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findReplies(commentId: string) {
    try {
      const replies = await this.ticketCommentsRepository.findAll({
        where: { parent_comment_id: commentId },
        include: [
          { model: Employees },
          { model: TicketComments, as: "parentComment" },
        ],
        order: [["created_at", "ASC"]],
      });
      return new DataResponseDto(
        replies,
        true,
        "Replies retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async findThreadedComments(ticketId: string) {
    try {
      // Get all top-level comments (no parent) for the ticket
      const topLevelComments = await this.ticketCommentsRepository.findAll({
        where: {
          ticket_id: ticketId,
          parent_comment_id: null,
        },
        include: [
          { model: Employees },
          {
            model: TicketComments,
            as: "replies",
            include: [
              { model: Employees },
              { model: TicketComments, as: "parentComment" },
            ],
            order: [["created_at", "ASC"]],
          },
        ],
        order: [["created_at", "ASC"]],
      });
      return new DataResponseDto(
        topLevelComments,
        true,
        "Threaded comments retrieved successfully"
      );
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }

  async remove(id: string) {
    try {
      const comment = await this.ticketCommentsRepository.findByPk(id);
      if (!comment) throw new NotFoundException("Comment not found");

      // Check if comment has replies
      const replies = await this.ticketCommentsRepository.findAll({
        where: { parent_comment_id: id },
      });

      if (replies.length > 0) {
        throw new UnauthorizedException(
          "Cannot delete comment with replies. Delete replies first."
        );
      }

      await comment.destroy();
      return new DataResponseDto(null, true, "Comment deleted successfully");
    } catch (error) {
      throw new UnauthorizedException(getErrorMessage(error));
    }
  }
}
