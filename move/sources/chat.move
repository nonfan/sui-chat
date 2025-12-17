module sui_chat::chat {
    use sui::event;

    // ============ Structs ============

    /// User profile object with friends list
    public struct UserProfile has key, store {
        id: UID,
        owner: address,
        nickname: vector<u8>,
        avatar_url: vector<u8>,
        friend_list: vector<address>,
    }

    /// Friend request object
    public struct FriendRequest has key, store {
        id: UID,
        from: address,
        to: address,
        message: vector<u8>,
        timestamp: u64,
    }

    /// Chat room object
    public struct ChatRoom has key, store {
        id: UID,
        creator: address,
        members: vector<address>,
        message_count: u64,
        created_at: u64,
    }

    /// Message object
    public struct Message has key, store {
        id: UID,
        room_id: ID,
        sender: address,
        content: vector<u8>,
        content_uri: vector<u8>,
        timestamp: u64,
    }

    // ============ Events ============

    public struct ProfileCreated has copy, drop {
        profile_id: ID,
        owner: address,
    }

    public struct FriendRequestSent has copy, drop {
        request_id: ID,
        from: address,
        to: address,
    }

    public struct FriendAdded has copy, drop {
        user: address,
        friend_addr: address,
    }

    public struct RoomCreated has copy, drop {
        room_id: ID,
        creator: address,
    }

    public struct MessageSent has copy, drop {
        message_id: ID,
        room_id: ID,
        sender: address,
        timestamp: u64,
    }

    // ============ User Profile Functions ============

    /// Create a new user profile
    public entry fun create_profile(
        nickname: vector<u8>,
        avatar_url: vector<u8>,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        let profile = UserProfile {
            id: object::new(ctx),
            owner: sender,
            nickname,
            avatar_url,
            friend_list: vector::empty(),
        };

        event::emit(ProfileCreated {
            profile_id: object::id(&profile),
            owner: sender,
        });

        transfer::transfer(profile, sender);
    }

    /// Update user profile
    public entry fun update_profile(
        profile: &mut UserProfile,
        nickname: vector<u8>,
        avatar_url: vector<u8>,
        ctx: &TxContext
    ) {
        assert!(profile.owner == ctx.sender(), 0);
        profile.nickname = nickname;
        profile.avatar_url = avatar_url;
    }

    // ============ Friend Functions ============

    /// Send a friend request
    public entry fun send_friend_request(
        to: address,
        message: vector<u8>,
        clock: &sui::clock::Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        assert!(sender != to, 3);

        let request = FriendRequest {
            id: object::new(ctx),
            from: sender,
            to,
            message,
            timestamp: sui::clock::timestamp_ms(clock),
        };

        event::emit(FriendRequestSent {
            request_id: object::id(&request),
            from: sender,
            to,
        });

        transfer::transfer(request, to);
    }

    /// Accept a friend request
    public entry fun accept_friend_request(
        profile: &mut UserProfile,
        request: FriendRequest,
        ctx: &TxContext
    ) {
        let sender = ctx.sender();
        assert!(profile.owner == sender, 0);
        assert!(request.to == sender, 4);

        let FriendRequest { id, from, to: _, message: _, timestamp: _ } = request;
        object::delete(id);

        if (!vector::contains(&profile.friend_list, &from)) {
            vector::push_back(&mut profile.friend_list, from);
        };

        event::emit(FriendAdded {
            user: sender,
            friend_addr: from,
        });
    }

    /// Reject/delete a friend request
    public entry fun reject_friend_request(
        request: FriendRequest,
        ctx: &TxContext
    ) {
        let sender = ctx.sender();
        assert!(request.to == sender, 4);

        let FriendRequest { id, from: _, to: _, message: _, timestamp: _ } = request;
        object::delete(id);
    }

    /// Remove a friend
    public entry fun remove_friend(
        profile: &mut UserProfile,
        friend_addr: address,
        ctx: &TxContext
    ) {
        assert!(profile.owner == ctx.sender(), 0);
        
        let (found, index) = vector::index_of(&profile.friend_list, &friend_addr);
        if (found) {
            vector::remove(&mut profile.friend_list, index);
        };
    }

    // ============ Chat Room Functions ============

    /// Create a new chat room
    public entry fun create_room(
        members: vector<address>,
        clock: &sui::clock::Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        let mut all_members = vector[sender];
        
        let mut i = 0;
        let len = vector::length(&members);
        while (i < len) {
            let member = *vector::borrow(&members, i);
            if (!vector::contains(&all_members, &member)) {
                vector::push_back(&mut all_members, member);
            };
            i = i + 1;
        };

        let room = ChatRoom {
            id: object::new(ctx),
            creator: sender,
            members: all_members,
            message_count: 0,
            created_at: sui::clock::timestamp_ms(clock),
        };

        event::emit(RoomCreated {
            room_id: object::id(&room),
            creator: sender,
        });

        transfer::share_object(room);
    }

    /// Add member to chat room
    public entry fun add_member(
        room: &mut ChatRoom,
        new_member: address,
        ctx: &TxContext
    ) {
        assert!(room.creator == ctx.sender(), 1);
        if (!vector::contains(&room.members, &new_member)) {
            vector::push_back(&mut room.members, new_member);
        };
    }

    /// Leave a chat room
    public entry fun leave_room(
        room: &mut ChatRoom,
        ctx: &TxContext
    ) {
        let sender = ctx.sender();
        let (found, index) = vector::index_of(&room.members, &sender);
        if (found) {
            vector::remove(&mut room.members, index);
        };
    }

    // ============ Message Functions ============

    /// Send a message to a chat room
    public entry fun send_message(
        room: &mut ChatRoom,
        content: vector<u8>,
        content_uri: vector<u8>,
        clock: &sui::clock::Clock,
        ctx: &mut TxContext
    ) {
        let sender = ctx.sender();
        assert!(vector::contains(&room.members, &sender), 2);

        let timestamp = sui::clock::timestamp_ms(clock);
        let room_id = object::id(room);

        let message = Message {
            id: object::new(ctx),
            room_id,
            sender,
            content,
            content_uri,
            timestamp,
        };

        room.message_count = room.message_count + 1;

        event::emit(MessageSent {
            message_id: object::id(&message),
            room_id,
            sender,
            timestamp,
        });

        transfer::share_object(message);
    }

    // ============ View Functions ============

    public fun get_room_members(room: &ChatRoom): &vector<address> {
        &room.members
    }

    public fun get_room_message_count(room: &ChatRoom): u64 {
        room.message_count
    }

    public fun get_message_content(message: &Message): &vector<u8> {
        &message.content
    }

    public fun get_message_sender(message: &Message): address {
        message.sender
    }

    public fun get_profile_nickname(profile: &UserProfile): &vector<u8> {
        &profile.nickname
    }

    public fun get_profile_friends(profile: &UserProfile): &vector<address> {
        &profile.friend_list
    }
}
