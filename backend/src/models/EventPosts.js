import mongoose from 'mongoose';

const eventPostSchema = new mongoose.Schema({
  eventId: {
    type: String, // Lưu ID event (reference MySQL)
    required: true
  },
  host_name: {
    type: String,
    required: true
  },
  banner: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  date: { //dateStart
    type: String,
    required: true
  },
  time: { //timeStart
    type: String,
    required: true
  },
  location: {
    type: String, // Mảng chứa comment (hoặc bạn có thể dùng collection riêng)
    required: true
  },
  capacity: {
    type: Number,
    default: 0,
    min: 0
  },
  participants: {
    type: Number,
    default: 0,
    min: 0
  },
  privacy: {
    type: String,
    enum: ['public', 'followers'],
    default: 'public'
  },
  status: {
    type: String,
    enum: ['enable', 'disable'],
    default: 'disable'
  }
}, {
  timestamps: true // Tự động tạo createdAt và updatedAt 
});

const EventPosts = mongoose.model('event_posts', eventPostSchema);

export default EventPosts;