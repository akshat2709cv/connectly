require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/connectly';

const users = [
  ['Aarav Mehta', 'aarav', 'aarav@connectly.test', 'Mumbai, India', 'Full-stack learner sharing daily build notes.'],
  ['Maya Kapoor', 'maya', 'maya@connectly.test', 'Delhi, India', 'Designer, coffee fan, and community builder.'],
  ['Rohan Singh', 'rohan', 'rohan@connectly.test', 'Bengaluru, India', 'Backend developer exploring MongoDB and Express.'],
  ['Sara Khan', 'sara', 'sara@connectly.test', 'Pune, India', 'Frontend enthusiast polishing tiny interaction details.'],
  ['Dev Patel', 'dev', 'dev@connectly.test', 'Ahmedabad, India', 'CodeAlpha intern documenting the journey.']
];

const postTexts = [
  'Just finished wiring session auth with bcrypt. Small wins feel big when the flow finally clicks.',
  'A clean profile page makes a social app feel alive. Cover images do a lot of quiet work.',
  'Today I learned that good empty states are part of the product, not decoration.',
  'Working with Mongoose population makes feed rendering much nicer once the relationships are clear.',
  'Blue UI themes can feel premium when spacing and contrast are treated with care.',
  'Comments are more fun when they appear instantly without refreshing the page.',
  'Following people should change the feed. That single detail makes the app feel personal.',
  'Reminder: validate files before upload. Image MIME checks are worth the tiny effort.',
  'Notifications page is now my favorite part of this build.',
  'Internship task progress: Connectly is getting close to demo-ready.'
];

const run = async () => {
  await mongoose.connect(MONGODB_URI);
  await Promise.all([User.deleteMany(), Post.deleteMany(), Comment.deleteMany(), Notification.deleteMany()]);
  const password = await bcrypt.hash('Demo@123', 12);
  const createdUsers = await User.insertMany(
    users.map(([fullName, username, email, location, bio]) => ({
      fullName,
      username,
      email,
      password,
      location,
      bio,
      website: `https://connectly.example/${username}`,
      profileImage: '/images/default-avatar.svg',
      coverImage: '/images/default-cover.svg'
    }))
  );

  createdUsers[0].following.push(createdUsers[1]._id, createdUsers[2]._id, createdUsers[4]._id);
  createdUsers[1].followers.push(createdUsers[0]._id);
  createdUsers[2].followers.push(createdUsers[0]._id);
  createdUsers[4].followers.push(createdUsers[0]._id);
  createdUsers[1].following.push(createdUsers[0]._id, createdUsers[3]._id);
  createdUsers[0].followers.push(createdUsers[1]._id);
  createdUsers[3].followers.push(createdUsers[1]._id);
  await Promise.all(createdUsers.map((user) => user.save()));

  const posts = await Post.insertMany(
    postTexts.map((content, index) => ({
      author: createdUsers[index % createdUsers.length]._id,
      content,
      likes: createdUsers.filter((_, userIndex) => userIndex !== index % createdUsers.length).slice(0, 3).map((user) => user._id)
    }))
  );

  await Comment.insertMany([
    { post: posts[0]._id, author: createdUsers[1]._id, content: 'This is a solid milestone.' },
    { post: posts[0]._id, author: createdUsers[2]._id, content: 'Auth always feels great once it works.' },
    { post: posts[3]._id, author: createdUsers[0]._id, content: 'Population saved me a lot of controller code too.' },
    { post: posts[6]._id, author: createdUsers[3]._id, content: 'Personalized feeds make the whole app click.' },
    { post: posts[9]._id, author: createdUsers[4]._id, content: 'Demo day energy.' }
  ]);

  await Notification.insertMany([
    { recipient: createdUsers[0]._id, sender: createdUsers[1]._id, type: 'follow' },
    { recipient: createdUsers[0]._id, sender: createdUsers[2]._id, type: 'like', post: posts[0]._id },
    { recipient: createdUsers[0]._id, sender: createdUsers[1]._id, type: 'comment', post: posts[0]._id }
  ]);

  console.log('Seed complete. Demo password for all users: Demo@123');
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
