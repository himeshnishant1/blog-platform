const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import your models (adjust paths as needed)
// const User = require('./models/User');
// const Post = require('./models/Post');
// const Comment = require('./models/Comment');

// If models are not in separate files, define them here
const userSchema = new mongoose.Schema({
  name: { type: String, trim: true, default: '' },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  content: { type: String, required: true },
  summary: { type: String, required: true, maxlength: 500 },
  tags: [{ type: String, trim: true }],
  author: { type: String, default: 'Anonymous' },
  authorEmail: { type: String, required: true, lowercase: true, trim: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  likes: { type: Number, default: 0 },
  likedBy: [{ type: String }]
}, { timestamps: true });

const commentSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  author: { type: String, required: true, trim: true },
  authorEmail: { type: String, required: true, lowercase: true, trim: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, trim: true },
  parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
  replies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  likes: { type: Number, default: 0 },
  likedBy: [{ type: String }]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post', postSchema);
const Comment = mongoose.model('Comment', commentSchema);

// User data
const users = [
  {
    name: 'Himesh Maurya',
    email: 'himeshnishant1@gmail.com',
    password: 'password123'
  },
  {
    name: 'Nishant Maurya',
    email: 'himeshmaurya18@gmail.com',
    password: 'password123'
  },
  {
    name: 'test user',
    email: 'test@yopmail.com',
    password: 'password123'
  }
];

// Post title templates and content generators
const postTemplates = {
  frontend: {
    titles: [
      "Understanding React Hooks in Depth",
      "CSS Grid vs Flexbox: When to Use What",
      "Building Responsive Web Applications",
      "Modern JavaScript ES6+ Features",
      "Vue.js vs React: A Developer's Perspective",
      "Optimizing Web Performance: Tips and Tricks",
      "Accessibility in Web Development",
      "Progressive Web Apps: The Future of Web",
      "Component-Based Architecture Best Practices",
      "State Management Patterns in Frontend",
      "Debugging JavaScript Applications Effectively",
      "Mobile-First Design Principles",
      "CSS-in-JS: Pros and Cons",
      "Frontend Testing Strategies",
      "Web Components: Native Solutions"
    ],
    tags: [
      ['javascript', 'frontend', 'webdev'],
      ['css', 'responsive', 'design'],
      ['react', 'hooks', 'javascript'],
      ['vue', 'frontend', 'spa'],
      ['performance', 'optimization'],
      ['accessibility', 'inclusive', 'webdev'],
      ['pwa', 'mobile', 'offline'],
      ['testing', 'jest', 'cypress'],
      ['components', 'architecture']
    ]
  },
  backend: {
    titles: [
      "Building Scalable APIs with Node.js",
      "Database Design Patterns and Best Practices",
      "Microservices Architecture: Lessons Learned",
      "RESTful API Design Guidelines",
      "Authentication and Authorization Strategies",
      "Caching Strategies for Better Performance",
      "Error Handling in Node.js Applications",
      "Docker Containerization for Developers",
      "GraphQL vs REST: Making the Right Choice",
      "Database Optimization Techniques",
      "Monitoring and Logging Best Practices",
      "Serverless Architecture with AWS Lambda",
      "Security Best Practices for Web APIs",
      "Message Queues and Async Processing",
      "Load Balancing and High Availability"
    ],
    tags: [
      ['nodejs', 'backend', 'api'],
      ['database', 'sql', 'optimization'],
      ['microservices', 'architecture'],
      ['rest', 'api', 'design'],
      ['auth', 'security', 'jwt'],
      ['caching', 'redis', 'performance'],
      ['docker', 'containers', 'devops'],
      ['graphql', 'api', 'query'],
      ['aws', 'serverless', 'lambda'],
      ['monitoring', 'logging', 'observability']
    ]
  },
  general: {
    titles: [
      "My Journey into Full Stack Development",
      "Code Review Best Practices",
      "Time Management Tips for Developers",
      "Remote Work: Productivity Lessons",
      "Learning New Technologies Effectively",
      "Building a Developer Portfolio",
      "Open Source Contribution Guide",
      "Technical Interview Preparation",
      "Choosing the Right Tech Stack",
      "Developer Tools That Boost Productivity",
      "Continuous Learning in Tech",
      "From Idea to MVP: A Developer's Journey",
      "Work-Life Balance in Software Development",
      "Effective Communication for Developers",
      "Career Growth in Software Engineering"
    ],
    tags: [
      ['career', 'development', 'learning'],
      ['productivity', 'tools', 'workflow'],
      ['remote', 'work', 'tips'],
      ['portfolio', 'career', 'showcase'],
      ['opensource', 'contribution', 'community'],
      ['interview', 'preparation', 'career'],
      ['techstack', 'decision', 'architecture'],
      ['mvp', 'startup', 'development'],
      ['communication', 'soft-skills'],
      ['growth', 'career', 'engineering']
    ]
  },
  devops: {
    titles: [
      "CI/CD Pipeline Setup for Beginners",
      "Infrastructure as Code with Terraform",
      "Kubernetes Deployment Strategies",
      "Monitoring Applications in Production",
      "AWS Services Every Developer Should Know",
      "Security in DevOps: DevSecOps Approach",
      "Container Orchestration Best Practices",
      "Automated Testing in CI/CD Pipelines",
      "Cloud Migration Strategies",
      "Version Control Workflows for Teams",
      "Database Backup and Recovery Strategies",
      "Performance Monitoring Tools",
      "Blue-Green Deployment Techniques",
      "Log Management and Analysis",
      "Disaster Recovery Planning"
    ],
    tags: [
      ['cicd', 'devops', 'automation'],
      ['terraform', 'iac', 'infrastructure'],
      ['kubernetes', 'containers', 'orchestration'],
      ['monitoring', 'observability', 'alerting'],
      ['aws', 'cloud', 'services'],
      ['security', 'devsecops', 'compliance'],
      ['git', 'workflow', 'collaboration'],
      ['backup', 'recovery', 'database'],
      ['deployment', 'production', 'strategy']
    ]
  }
};

// Content generators for different post types
const generatePostContent = (title, category, authorIndex) => {
  const authors = ['Himesh Maurya', 'Nishant Maurya', 'test user'];
  const authorName = authors[authorIndex];
  
  const contentTemplates = {
    intro: [
      `I've been working with ${title.toLowerCase()} for a while now, and I wanted to share some insights I've gathered along the way.`,
      `Recently, I've been diving deep into ${title.toLowerCase()}, and the experience has been quite enlightening.`,
      `After spending considerable time with ${title.toLowerCase()}, I thought it would be valuable to share my learnings with the community.`,
      `${title} has been a game-changer in my development workflow. Let me explain why.`,
      `I wanted to write about ${title.toLowerCase()} because it's something many developers struggle with.`
    ],
    
    body: {
      frontend: [
        "The key insight I've discovered is that understanding the underlying principles is more important than memorizing syntax. When you grasp the why behind the what, everything else falls into place naturally.",
        "One of the biggest challenges I faced was managing component state effectively. After trying various approaches, I've found that keeping state as close to where it's used as possible leads to much cleaner and more maintainable code.",
        "Performance optimization became crucial as our application grew. The techniques I've learned not only improved user experience but also made debugging much easier.",
        "User experience should always be at the forefront of our decisions. Every technical choice we make should ultimately serve the people using our applications.",
        "Responsive design isn't just about making things look good on different screen sizes. It's about creating experiences that work seamlessly across all devices and contexts."
      ],
      backend: [
        "Scalability isn't just about handling more users - it's about building systems that can evolve with changing requirements while maintaining performance and reliability.",
        "Security should never be an afterthought. Building secure applications from the ground up is always easier than trying to retrofit security later.",
        "Database design decisions made early in a project can have long-lasting impacts. Taking time to model your data correctly upfront saves countless hours down the road.",
        "Error handling is where good applications become great applications. Users should never be left wondering what went wrong or how to fix it.",
        "Monitoring and logging are essential for understanding how your application behaves in production. You can't fix what you can't see."
      ],
      general: [
        "The most important skill any developer can develop is the ability to learn continuously. Technology changes rapidly, but strong fundamentals and learning strategies remain constant.",
        "Communication skills are just as important as technical skills. The ability to explain complex concepts clearly can make or break a project's success.",
        "Building a sustainable development practice means finding the right balance between moving fast and maintaining quality. It's not about choosing one over the other.",
        "Every project teaches you something new, whether it succeeds or fails. The key is to document and reflect on these learnings so they compound over time.",
        "Collaboration makes everything better. Working with others not only improves the end result but also makes the journey more enjoyable and educational."
      ],
      devops: [
        "Automation isn't just about saving time - it's about reducing human error and creating predictable, repeatable processes that scale with your team.",
        "Infrastructure as code has revolutionized how we think about system management. Treating infrastructure like software brings all the benefits of version control, testing, and collaboration.",
        "Monitoring is about more than just keeping systems running. Good monitoring helps you understand user behavior, identify optimization opportunities, and plan for growth.",
        "Security in DevOps isn't about adding more gates - it's about integrating security practices seamlessly into your existing workflows so they enhance rather than hinder productivity.",
        "The goal of any DevOps practice should be to enable developers to focus on building great software while the infrastructure and deployment processes fade into the background."
      ]
    },
    
    conclusion: [
      "What's been your experience with this? I'd love to hear different perspectives and approaches from the community.",
      "I'm always learning and refining my approach. What would you do differently, or what has worked well for you?",
      "These are just my thoughts based on my experience. I'm curious to hear how others have tackled similar challenges.",
      "The journey of learning never ends in tech. What resources or next steps would you recommend?",
      "I hope this helps someone who might be facing similar challenges. Feel free to share your own experiences in the comments!"
    ]
  };
  
  const intro = contentTemplates.intro[Math.floor(Math.random() * contentTemplates.intro.length)];
  const bodyOptions = contentTemplates.body[category] || contentTemplates.body.general;
  const body1 = bodyOptions[Math.floor(Math.random() * bodyOptions.length)];
  const body2 = bodyOptions[Math.floor(Math.random() * bodyOptions.length)];
  const conclusion = contentTemplates.conclusion[Math.floor(Math.random() * contentTemplates.conclusion.length)];
  
  return `${intro}

${body1}

${body2}

${conclusion}`;
};

// Comment templates
const commentTemplates = [
  "This is really insightful! I've been struggling with exactly this issue and your approach makes a lot of sense.",
  "Great post! I'd love to hear more about your experience with the challenges you mentioned.",
  "Thanks for sharing this. I've had similar experiences and it's always good to see different perspectives on the same problems.",
  "This resonates with me a lot. I recently went through something similar and learned many of the same lessons.",
  "Excellent write-up! Have you considered trying alternative approaches? I'd be curious to hear your thoughts.",
  "I really appreciate you taking the time to share this. The community benefits so much from these kinds of detailed posts.",
  "Your experience mirrors mine almost exactly. It's reassuring to know others have faced the same challenges.",
  "This is exactly what I needed to read today. Thank you for the detailed explanation and practical advice.",
  "Great points throughout. I especially found your section about best practices really valuable.",
  "I've bookmarked this for future reference. Really solid advice that I can see myself applying to my current projects."
];

const replyTemplates = [
  "I completely agree with your perspective on this. It's been my experience as well.",
  "That's a really good point. I hadn't considered that angle before.",
  "Thanks for the additional insight! That definitely adds to the discussion.",
  "Interesting approach. I've been doing something similar and it's worked well for me too.",
  "You raise a good question. I'd love to hear what others think about this.",
  "That makes a lot of sense. I appreciate you sharing your experience with this.",
  "I've had mixed results with that approach, but I can see how it would work well in your situation.",
  "Great suggestion! I'm definitely going to try implementing something like that.",
  "You're absolutely right about that. It's one of those lessons you learn through experience.",
  "Thanks for clarifying that point. It helps put everything into better perspective."
];

// Helper functions
const getRandomElement = (array) => array[Math.floor(Math.random() * array.length)];
const getRandomElements = (array, count) => {
  const shuffled = array.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Generate posts
const generatePosts = () => {
  const posts = [];
  const categories = Object.keys(postTemplates);
  
  for (let i = 0; i < 100; i++) {
    const category = getRandomElement(categories);
    const template = postTemplates[category];
    const title = getRandomElement(template.titles);
    const authorIndex = Math.floor(Math.random() * 3);
    const tags = getRandomElement(template.tags);
    
    const content = generatePostContent(title, category, authorIndex);
    const summary = content.split('\n\n')[0].substring(0, 400) + '...';
    
    posts.push({
      title,
      content,
      summary,
      tags,
      authorIndex
    });
  }
  
  return posts;
};

// Generate comments for posts
const generateComments = (postsCount) => {
  const comments = [];
  
  for (let postIndex = 0; postIndex < postsCount; postIndex++) {
    // Generate 0-8 comments per post (weighted towards fewer comments)
    const commentCount = Math.random() < 0.3 ? 0 : 
                        Math.random() < 0.5 ? 1 : 
                        Math.random() < 0.7 ? 2 :
                        Math.random() < 0.85 ? 3 :
                        Math.floor(Math.random() * 6) + 1;
    
    for (let c = 0; c < commentCount; c++) {
      const authorIndex = Math.floor(Math.random() * 3);
      const content = getRandomElement(commentTemplates);
      
      const comment = {
        content,
        authorIndex,
        postIndex,
        replies: []
      };
      
      // 40% chance of having 1-3 replies
      if (Math.random() < 0.4) {
        const replyCount = Math.floor(Math.random() * 3) + 1;
        for (let r = 0; r < replyCount; r++) {
          const replyAuthorIndex = Math.floor(Math.random() * 3);
          const replyContent = getRandomElement(replyTemplates);
          
          comment.replies.push({
            content: replyContent,
            authorIndex: replyAuthorIndex
          });
        }
      }
      
      comments.push(comment);
    }
  }
  
  return comments;
};

// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect("mongodb+srv://himeshnishant1:AsseHAW0kQCpRZd3@cluster0.bsppecr.mongodb.net/blog?retryWrites=true&w=majority&appName=Cluster0", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Helper function to add delay between operations
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Main insertion function
const insertDummyData = async () => {
  try {
    console.log('🧹 Cleaning existing data...');
    // await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    
    console.log('👥 Creating users...');
    const createdUsers = await User.find();
    // for (let i = 0; i < users.length; i++) {
    //   const user = new User(users[i]);
    //   const savedUser = await user.save();
    //   createdUsers.push(savedUser);
    //   console.log(`   ✅ Created user: ${savedUser.name}`);
    //   await delay(50);
    // }

    console.log('📝 Generating and creating 100 posts...');
    const postsData = generatePosts();
    const createdPosts = [];
    
    for (let i = 0; i < postsData.length; i++) {
      const postData = postsData[i];
      const authorUser = createdUsers[postData.authorIndex];
      
      const post = new Post({
        title: postData.title,
        content: postData.content,
        summary: postData.summary,
        tags: postData.tags,
        author: authorUser.name,
        authorEmail: authorUser.email,
        authorId: authorUser._id,
        likes: Math.floor(Math.random() * 25) + 1,
        likedBy: Math.random() > 0.5 ? [createdUsers[Math.floor(Math.random() * createdUsers.length)].email] : []
      });
      
      const savedPost = await post.save();
      createdPosts.push(savedPost);
      
      if ((i + 1) % 10 === 0) {
        console.log(`   ✅ Created ${i + 1} posts...`);
      }
      await delay(20);
    }

    console.log('💬 Generating and creating comments...');
    const commentsData = generateComments(createdPosts.length);
    let totalComments = 0;
    let totalReplies = 0;
    
    for (let i = 0; i < commentsData.length; i++) {
      const commentData = commentsData[i];
      const authorUser = createdUsers[commentData.authorIndex];
      const post = createdPosts[commentData.postIndex];
      
      // Create main comment
      const comment = new Comment({
        postId: post._id,
        author: authorUser.name,
        authorEmail: authorUser.email,
        authorId: authorUser._id,
        content: commentData.content,
        likes: Math.floor(Math.random() * 10),
        likedBy: Math.random() > 0.7 ? [createdUsers[Math.floor(Math.random() * createdUsers.length)].email] : []
      });
      
      const savedComment = await comment.save();
      totalComments++;
      
      // Create replies if they exist
      if (commentData.replies && commentData.replies.length > 0) {
        for (let j = 0; j < commentData.replies.length; j++) {
          const replyData = commentData.replies[j];
          const replyAuthorUser = createdUsers[replyData.authorIndex];
          
          const reply = new Comment({
            postId: post._id,
            author: replyAuthorUser.name,
            authorEmail: replyAuthorUser.email,
            authorId: replyAuthorUser._id,
            content: replyData.content,
            parentComment: savedComment._id,
            likes: Math.floor(Math.random() * 5),
            likedBy: Math.random() > 0.8 ? [createdUsers[Math.floor(Math.random() * createdUsers.length)].email] : []
          });
          
          const savedReply = await reply.save();
          totalReplies++;
          
          // Add reply to parent's replies array
          await Comment.findByIdAndUpdate(savedComment._id, {
            $push: { replies: savedReply._id }
          });
          
          await delay(10);
        }
      }
      
      if ((i + 1) % 50 === 0) {
        console.log(`   ✅ Created ${i + 1} comments...`);
      }
      await delay(15);
    }

    console.log('\n🎉 Dummy data insertion completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   👥 Users: ${createdUsers.length}`);
    console.log(`   📝 Posts: ${createdPosts.length}`);
    console.log(`   💬 Comments: ${totalComments}`);
    console.log(`   ↳ Replies: ${totalReplies}`);
    console.log(`   📊 Total Comments: ${totalComments + totalReplies}`);
    
  } catch (error) {
    console.error('❌ Error inserting dummy data:', error);
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  await insertDummyData();
  await mongoose.connection.close();
  console.log('\n👋 Database connection closed');
  process.exit(0);
};

// Handle script execution
if (require.main === module) {
  runScript();
}

module.exports = {
  insertDummyData,
  connectDB
};