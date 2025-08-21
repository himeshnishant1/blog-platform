# Blog Platform

A full-stack blog platform built with React, Redux, Node.js, Express, and MongoDB. Features include post creation, editing, commenting, likes, search, filtering, and responsive design.

## Features

### Frontend (React + Redux + Tailwind CSS)
- **Post List Page**: Display all posts with titles, summaries, and tags
- **Post Detail Page**: Show full content of a single post
- **Add New Post Form**: Create new blog entries
- **Edit Post Form**: Update existing posts
- **Search Functionality**: Find posts by keywords
- **Tag Filtering**: Filter posts by categories/topics
- **Responsive Design**: Works on both laptop and mobile devices
- **Nested Comments**: Add comments and reply to other comments
- **Like System**: Like/unlike posts and comments
- **Modern UI**: Beautiful and intuitive user interface

### Backend (Node.js + Express + MongoDB)
- **RESTful API**: Complete CRUD operations for posts and comments
- **Database Integration**: MongoDB with Mongoose ODM
- **Search & Filtering**: Advanced search with text indexing
- **Validation**: Input validation and error handling
- **Nested Comments**: Support for threaded comments
- **Like System**: Track likes for posts and comments
- **Data Integrity**: Proper timestamps and relationships

## Tech Stack

### Frontend
- React 18
- Redux Toolkit
- React Router DOM
- Tailwind CSS
- Axios
- React Hot Toast

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Express Validator
- CORS

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blog-platform
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   
   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Environment Setup**
   
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/blog-platform
   NODE_ENV=development
   JWT_SECRET=change_me
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system. If using MongoDB Atlas, update the `MONGODB_URI` in the `.env` file.

## Running the Application

### Development Mode

1. **Start both frontend and backend simultaneously**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:5000`
   - Frontend development server on `http://localhost:3000`

2. **Or start them separately**
   ```bash
   # Start backend only
   npm run server
   
   # Start frontend only
   npm run client
   ```

### Production Mode

1. **Build the frontend**
   ```bash
   npm run build
   ```

2. **Start the backend**
   ```bash
   cd backend
   npm start
   ```

## API Endpoints

### Posts
- `GET /api/posts` - Get all posts (with search, filtering, sorting)
- `GET /api/posts/:id` - Get single post by ID
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update existing post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike post
- `GET /api/posts/tags/all` - Get all unique tags

### Comments
- `GET /api/comments/post/:postId` - Get comments for a post
- `GET /api/comments/:id` - Get single comment
- `POST /api/comments` - Create new comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment
- `POST /api/comments/:id/like` - Like/unlike comment

## Usage

### Creating Posts
1. Navigate to the "New Post" page
2. Fill in the title, summary, content, and author
3. Add tags to categorize your post
4. Click "Create Post"

### Managing Posts
- **View Posts**: Browse all posts on the home page
- **Search**: Use the search bar to find specific posts
- **Filter**: Use tag filters to narrow down posts
- **Sort**: Sort posts by date, title, likes, or author
- **Edit**: Click "Edit" on any post to modify it
- **Delete**: Click "Delete" to remove a post

### Comments
- **Add Comments**: Write comments on any post
- **Reply**: Reply to existing comments to create threads
- **Edit**: Modify your comments
- **Delete**: Remove your comments
- **Like**: Like comments you find helpful

### Responsive Design
The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

## Project Structure

```
blog-platform/
├── backend/
│   ├── models/
│   │   ├── Post.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── posts.js
│   │   └── comments.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   │   └── slices/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── package.json
└── README.md
```

## Features in Detail

### Search and Filtering
- **Text Search**: Search through post titles, content, and tags
- **Tag Filtering**: Filter posts by multiple tags
- **Sorting**: Sort by creation date, title, likes, or author
- **Combined Filters**: Use search and tags together

### Nested Comments
- **Threaded Discussions**: Reply to comments to create conversations
- **Visual Hierarchy**: Indented replies show the comment structure
- **Full CRUD**: Create, read, update, and delete comments
- **Like System**: Like comments to show appreciation

### Like System
- **Post Likes**: Like/unlike posts with visual feedback
- **Comment Likes**: Like/unlike individual comments
- **User Tracking**: Track which users have liked content
- **Real-time Updates**: Like counts update immediately

### Responsive Design
- **Mobile-First**: Designed for mobile devices first
- **Breakpoint System**: Responsive breakpoints for different screen sizes
- **Touch-Friendly**: Optimized for touch interactions
- **Flexible Layout**: Adapts to different screen orientations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.
