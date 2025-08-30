import { AssetHistory } from "./asset_history.entity";
import { Tickets } from "../../TICKETS/TICKET/tickets.entity";
import { AssetParts } from "../ASSET_PARTS/asset_parts.entity";

export const AssetHistoryProviders = [
  {
    provide: "AssetHistoryRepository",
    useValue: AssetHistory,
  },
  {
    provide: "TicketsRepository",
    useValue: Tickets,
  },
  {
    provide: "AssetPartsRepository",
    useValue: AssetParts,
  },
]; 