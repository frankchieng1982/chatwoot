class AddFollowUpColumnsToConversations < ActiveRecord::Migration[7.0]
  def change
    add_column :conversations, :follow_up_at, :datetime
    add_column :conversations, :follow_up_note, :text
    add_index :conversations, :follow_up_at
  end
end
