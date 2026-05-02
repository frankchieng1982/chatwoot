class Conversations::FilterService < FilterService
  ATTRIBUTE_MODEL = 'conversation_attribute'.freeze

  def initialize(params, user, account)
    @account = account
    super(params, user)
  end

  def filter_operation(query_hash, current_index)
    attribute_key = query_hash[:attribute_key]

    return follow_up_status_filter_query(query_hash, current_index) if attribute_key == 'follow_up_status'

    super
  end

  def perform
    validate_query_operator
    @conversations = query_builder(@filters['conversations'])
    mine_count, unassigned_count, all_count, = set_count_for_all_conversations
    assigned_count = all_count - unassigned_count

    {
      conversations: conversations,
      count: {
        mine_count: mine_count,
        assigned_count: assigned_count,
        unassigned_count: unassigned_count,
        all_count: all_count
      }
    }
  end

  def base_relation
    conversations = @account.conversations.includes(
      :taggings, :inbox, { assignee: { avatar_attachment: [:blob] } }, { contact: { avatar_attachment: [:blob] } }, :team, :messages, :contact_inbox
    )

    Conversations::PermissionFilterService.new(
      conversations,
      @user,
      @account
    ).perform
  end

  def current_page
    @params[:page] || 1
  end

  def filter_config
    {
      entity: 'Conversation',
      table_name: 'conversations'
    }
  end

  def conversations
    @conversations.sort_on_last_activity_at.page(current_page)
  end

  def follow_up_status_filter_query(query_hash, current_index)
    values = query_hash['values']
    operator = query_hash['filter_operator'] == 'equal_to' ? '=' : '!='
    query_operator = query_hash[:query_operator]

    conditions = values.map do |value|
      case value
      when 'overdue'
        "(conversations.follow_up_at IS NOT NULL AND conversations.follow_up_at <= NOW())"
      when 'upcoming'
        "(conversations.follow_up_at IS NOT NULL AND conversations.follow_up_at > NOW())"
      when 'pending'
        "conversations.follow_up_at IS NOT NULL"
      when 'none'
        "conversations.follow_up_at IS NULL"
      else
        "1=0"
      end
    end

    combined_condition = if operator == '='
                           "(#{conditions.join(' OR ')})"
                         else
                           "(#{conditions.map { |c| "NOT (#{c})" }.join(' AND ')})"
                         end

    "#{combined_condition} #{query_operator}"
  end
end
