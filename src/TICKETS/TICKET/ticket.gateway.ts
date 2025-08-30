import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Logger } from "@nestjs/common";
import { Tickets } from "./tickets.entity";

export interface TicketAlert {
  type:
    | "created"
    | "updated"
    | "assigned"
    | "escalated"
    | "sla_breach"
    | "status_changed";
  ticket_id: string;
  ticket_number: string;
  title: string;
  message: string;
  timestamp: Date;
  priority?: string;
  assignee?: string;
  reporter?: string;
  data?: any;
}

export interface UserSubscription {
  userId: string;
  socketId: string;
  subscriptions: string[]; // ticket IDs or 'all'
}

@WebSocketGateway({
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
  namespace: "/tickets",
})
export class TicketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(TicketGateway.name);
  private connectedUsers: Map<string, UserSubscription> = new Map();

  handleConnection(client: Socket) {
    const userId =
      client.handshake.auth.userId || client.handshake.query.userId;
    if (userId) {
      this.connectedUsers.set(client.id, {
        userId: userId as string,
        socketId: client.id,
        subscriptions: [],
      });
      this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
    } else {
      this.logger.warn(`Client connected without userId: ${client.id}`);
    }
  }

  handleDisconnect(client: Socket) {
    this.connectedUsers.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage("subscribeToTicket")
  handleSubscribeToTicket(
    @ConnectedSocket() client: Socket,
    @MessageBody() ticketId: string
  ) {
    const userSub = this.connectedUsers.get(client.id);
    if (userSub && !userSub.subscriptions.includes(ticketId)) {
      userSub.subscriptions.push(ticketId);
      client.join(`ticket-${ticketId}`);
      this.logger.log(
        `User ${userSub.userId} subscribed to ticket ${ticketId}`
      );

      client.emit("subscriptionConfirmed", {
        ticketId,
        message: `Subscribed to ticket ${ticketId}`,
      });
    }
  }

  @SubscribeMessage("unsubscribeFromTicket")
  handleUnsubscribeFromTicket(
    @ConnectedSocket() client: Socket,
    @MessageBody() ticketId: string
  ) {
    const userSub = this.connectedUsers.get(client.id);
    if (userSub) {
      userSub.subscriptions = userSub.subscriptions.filter(
        (id) => id !== ticketId
      );
      client.leave(`ticket-${ticketId}`);
      this.logger.log(
        `User ${userSub.userId} unsubscribed from ticket ${ticketId}`
      );

      client.emit("unsubscriptionConfirmed", {
        ticketId,
        message: `Unsubscribed from ticket ${ticketId}`,
      });
    }
  }

  @SubscribeMessage("subscribeToAllTickets")
  handleSubscribeToAllTickets(@ConnectedSocket() client: Socket) {
    const userSub = this.connectedUsers.get(client.id);
    if (userSub && !userSub.subscriptions.includes("all")) {
      userSub.subscriptions.push("all");
      client.join("all-tickets");
      this.logger.log(`User ${userSub.userId} subscribed to all tickets`);

      client.emit("subscriptionConfirmed", {
        type: "all",
        message: "Subscribed to all tickets",
      });
    }
  }

  @SubscribeMessage("unsubscribeFromAllTickets")
  handleUnsubscribeFromAllTickets(@ConnectedSocket() client: Socket) {
    const userSub = this.connectedUsers.get(client.id);
    if (userSub) {
      userSub.subscriptions = userSub.subscriptions.filter(
        (id) => id !== "all"
      );
      client.leave("all-tickets");
      this.logger.log(`User ${userSub.userId} unsubscribed from all tickets`);

      client.emit("unsubscriptionConfirmed", {
        type: "all",
        message: "Unsubscribed from all tickets",
      });
    }
  }

  @SubscribeMessage("joinDepartment")
  handleJoinDepartment(
    @ConnectedSocket() client: Socket,
    @MessageBody() departmentId: string
  ) {
    const userSub = this.connectedUsers.get(client.id);
    if (userSub) {
      client.join(`department-${departmentId}`);
      this.logger.log(
        `User ${userSub.userId} joined department ${departmentId}`
      );

      client.emit("departmentJoined", {
        departmentId,
        message: `Joined department ${departmentId}`,
      });
    }
  }

  @SubscribeMessage("leaveDepartment")
  handleLeaveDepartment(
    @ConnectedSocket() client: Socket,
    @MessageBody() departmentId: string
  ) {
    const userSub = this.connectedUsers.get(client.id);
    if (userSub) {
      client.leave(`department-${departmentId}`);
      this.logger.log(`User ${userSub.userId} left department ${departmentId}`);

      client.emit("departmentLeft", {
        departmentId,
        message: `Left department ${departmentId}`,
      });
    }
  }

  // Public methods to send alerts
  async sendTicketAlert(alert: TicketAlert) {
    this.logger.log(
      `Sending ticket alert: ${alert.type} for ticket ${alert.ticket_id}`
    );

    // Send to specific ticket subscribers
    this.server.to(`ticket-${alert.ticket_id}`).emit("ticketAlert", alert);

    // Send to all tickets subscribers
    this.server.to("all-tickets").emit("ticketAlert", alert);

    // Send to department if ticket has department
    if (alert.data?.department_id) {
      this.server
        .to(`department-${alert.data.department_id}`)
        .emit("ticketAlert", alert);
    }
  }

  async sendTicketCreated(ticket: Tickets) {
    const alert: TicketAlert = {
      type: "created",
      ticket_id: ticket.ticket_id,
      ticket_number: ticket.ticket_number,
      title: ticket.title,
      message: `New ticket created: ${ticket.title}`,
      timestamp: new Date(),
      priority: ticket.priority_id,
      reporter: ticket.reported_by,
      data: {
        status: ticket.status,
        ticket_type: ticket.ticket_type,
        department_id: ticket.department_id,
        asset_id: ticket.asset_id,
      },
    };

    await this.sendTicketAlert(alert);
  }

  async sendTicketUpdated(ticket: Tickets, changes: any) {
    const alert: TicketAlert = {
      type: "updated",
      ticket_id: ticket.ticket_id,
      ticket_number: ticket.ticket_number,
      title: ticket.title,
      message: `Ticket updated: ${ticket.title}`,
      timestamp: new Date(),
      priority: ticket.priority_id,
      assignee: ticket.assigned_to,
      reporter: ticket.reported_by,
      data: {
        changes,
        status: ticket.status,
        ticket_type: ticket.ticket_type,
        department_id: ticket.department_id,
      },
    };

    await this.sendTicketAlert(alert);
  }

  async sendTicketAssigned(
    ticket: Tickets,
    oldAssignee: string,
    newAssignee: string
  ) {
    const alert: TicketAlert = {
      type: "assigned",
      ticket_id: ticket.ticket_id,
      ticket_number: ticket.ticket_number,
      title: ticket.title,
      message: `Ticket assigned to new user`,
      timestamp: new Date(),
      priority: ticket.priority_id,
      assignee: newAssignee,
      reporter: ticket.reported_by,
      data: {
        old_assignee: oldAssignee,
        new_assignee: newAssignee,
        status: ticket.status,
        department_id: ticket.department_id,
      },
    };

    await this.sendTicketAlert(alert);
  }

  async sendTicketEscalated(ticket: Tickets, escalationLevel: number) {
    const alert: TicketAlert = {
      type: "escalated",
      ticket_id: ticket.ticket_id,
      ticket_number: ticket.ticket_number,
      title: ticket.title,
      message: `Ticket escalated to level ${escalationLevel}`,
      timestamp: new Date(),
      priority: ticket.priority_id,
      assignee: ticket.assigned_to,
      reporter: ticket.reported_by,
      data: {
        escalation_level: escalationLevel,
        status: ticket.status,
        department_id: ticket.department_id,
      },
    };

    await this.sendTicketAlert(alert);
  }

  async sendSlaBreach(ticket: Tickets, slaType: "response" | "resolution") {
    const alert: TicketAlert = {
      type: "sla_breach",
      ticket_id: ticket.ticket_id,
      ticket_number: ticket.ticket_number,
      title: ticket.title,
      message: `SLA ${slaType} time breached for ticket`,
      timestamp: new Date(),
      priority: ticket.priority_id,
      assignee: ticket.assigned_to,
      reporter: ticket.reported_by,
      data: {
        sla_type: slaType,
        status: ticket.status,
        department_id: ticket.department_id,
      },
    };

    await this.sendTicketAlert(alert);
  }

  async sendStatusChanged(
    ticket: Tickets,
    oldStatus: string,
    newStatus: string
  ) {
    const alert: TicketAlert = {
      type: "status_changed",
      ticket_id: ticket.ticket_id,
      ticket_number: ticket.ticket_number,
      title: ticket.title,
      message: `Ticket status changed from ${oldStatus} to ${newStatus}`,
      timestamp: new Date(),
      priority: ticket.priority_id,
      assignee: ticket.assigned_to,
      reporter: ticket.reported_by,
      data: {
        old_status: oldStatus,
        new_status: newStatus,
        ticket_type: ticket.ticket_type,
        department_id: ticket.department_id,
      },
    };

    await this.sendTicketAlert(alert);
  }

  // Get connected users for debugging
  getConnectedUsers() {
    return Array.from(this.connectedUsers.values());
  }

  // Get user subscriptions
  getUserSubscriptions(userId: string) {
    return Array.from(this.connectedUsers.values())
      .filter((user) => user.userId === userId)
      .map((user) => user.subscriptions);
  }
}
