export type ItemType = 'lost' | 'found';

export type ItemCategory =
  | 'Electronics'
  | 'Accessories'
  | 'Bags'
  | 'Clothing'
  | 'Documents'
  | 'Books'
  | 'Stationery'
  | 'Keys'
  | 'Water Bottles'
  | 'Personal Belongings'
  | 'Other';

export type CampusLocation =
  | 'Main Block'
  | 'Library'
  | 'Cafeteria'
  | 'Auditorium'
  | 'Parking Area'
  | 'Sports Complex'
  | 'Laboratories'
  | 'Hostels'
  | 'Other';

export type ItemStatus =
  | 'Active'
  | 'Under Verification'
  | 'Matched'
  | 'Recovered'
  | 'Flagged';

export interface CampusItem {
  id: string;
  refCode: string;
  type: ItemType;
  title: string;
  category: ItemCategory;
  description: string;
  location: CampusLocation;
  specificSpot: string;
  date: string;
  timeApprox: string;
  status: ItemStatus;
  imageUrl: string;
  identifyingMarks: string;
  reporterName: string;
  reporterRole: 'Student' | 'Faculty' | 'Staff';
  reporterDepartment: string;
  reporterHandle: string;
  isMine?: boolean;
  isSaved?: boolean;
  aiTags: string[];
}

export interface PotentialMatch {
  id: string;
  lostItemId: string;
  foundItemId: string;
  confidence: number;
  reason: string;
  status: 'New' | 'Reviewed' | 'Dismissed';
}

export type ClaimStatus =
  | 'Pending Review'
  | 'Under Verification'
  | 'Approved'
  | 'Rejected'
  | 'Successfully Recovered';

export interface OwnershipClaim {
  id: string;
  itemId: string;
  itemTitle: string;
  itemImage: string;
  claimantName: string;
  claimantRole: string;
  claimantDepartment: string;
  explanation: string;
  distinguishingDetails: string;
  submittedDate: string;
  status: ClaimStatus;
  isIncoming: boolean;
  handoverCode?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
  safeSpot?: string;
}

export interface Conversation {
  id: string;
  participantName: string;
  participantRole: string;
  participantAvatar: string;
  itemTitle: string;
  itemImage: string;
  itemRef: string;
  unreadCount: number;
  lastTimestamp: string;
  messages: ChatMessage[];
}

export type NotificationCategory =
  | 'Potential Match'
  | 'New Claim'
  | 'Claim Approved'
  | 'Claim Rejected'
  | 'Item Recovered'
  | 'New Message'
  | 'Listing Update';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  targetTab: string;
  targetItemId?: string;
  itemImage?: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'Student' | 'Faculty' | 'Staff';
  department: string;
  campusId: string;
  isTestAccount: boolean;
  avatar: string;
  joinedDate: string;
}
