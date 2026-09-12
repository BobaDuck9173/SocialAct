import React, { useState } from 'react'
import PostCard from './PostCard.jsx';
import {
    Image as ImageIcon
} from 'lucide-react';
import CreatePost from '../Home/CreatePost.jsx';
import CreateEventPage from '../../pages/CreateEvent.jsx';

const Post = ({ MY_POSTS, CURRENT_USER }) => {
    const [isCreateEventOpen, setCreateEventOpen] = useState(false);
    console.log("Rendering Post component with posts:", MY_POSTS);
    return (
        <div className="animate-in fade-in slide-in-from-bottom-2">
            <CreateEventPage isOpen={isCreateEventOpen} onClose={() => { setCreateEventOpen(false) }} CURRENT_USER={CURRENT_USER}/>
            <CreatePost CURRENT_USER={CURRENT_USER} setCreateEventOpen={setCreateEventOpen}/>
            <div className="space-y-6">
                {MY_POSTS.map(post => (
                    <PostCard key={post._id} data={post} user={CURRENT_USER}/>))}
                <div className="text-center py-4 text-slate-400 text-sm">
                    Đã hiển thị hết bài viết
                </div>
            </div>
        </div>
    )
}

export default Post
