export type UserProfile = {
  uid: string;
  name: string;
  emoji: string;
  id: string; // ting-xxxx id
};

export type Contact = {
  uid: string;
  name: string;
  emoji: string;
};

export type Message = {
  text: string;
  sender: string;
  timestamp: number;
};

export type FriendRequest = {
  from: string;
  fromName: string;
  fromEmoji: string;
  status: 'pending';
};

export type CallLog = {
    with: string;
    type: 'voice' | 'video';
    status: 'ended' | 'rejected' | 'missed';
    timestamp: number;
    direction: 'incoming' | 'outgoing';
}

export type Call = {
  id: string;
  caller: string;
  callee: string;
  status: 'ringing' | 'active' | 'ended' | 'rejected';
  type: 'video' | 'voice';
  offer?: any;
  answer?: any;
}
