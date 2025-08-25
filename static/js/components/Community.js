// Community Component
let communityPosts = [];

function initCommunity() {
    renderCommunity();
}

function renderCommunity() {
    const component = document.getElementById('communityComponent');
    component.innerHTML = `
        <div class="max-w-4xl mx-auto">
            <div class="mb-8">
                <h2 class="text-3xl font-bold text-gray-800 mb-2" data-translate>Farmer Community</h2>
                <p class="text-gray-600" data-translate>Share experiences, ask questions, and learn from fellow farmers</p>
            </div>

            <!-- New Post Form -->
            <div class="bg-white rounded-lg shadow-lg p-6 mb-8">
                <h3 class="text-xl font-semibold text-gray-800 mb-4" data-translate>Start a Discussion</h3>
                <form id="newPostForm" class="space-y-4">
                    <div>
                        <input type="text" id="postTitle" placeholder="Discussion title..." 
                               class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                               data-translate-placeholder="Discussion title...">
                    </div>
                    <div>
                        <textarea id="postContent" rows="4" placeholder="Share your experience, ask a question..."
                                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                  data-translate-placeholder="Share your experience, ask a question..."></textarea>
                    </div>
                    <div class="flex items-center space-x-4">
                        <input type="text" id="postAuthor" placeholder="Your name (optional)" 
                               class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                               data-translate-placeholder="Your name (optional)">
                        <button type="submit" class="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors">
                            <i class="fas fa-paper-plane mr-2"></i>
                            <span data-translate>Post</span>
                        </button>
                    </div>
                </form>
            </div>

            <!-- Loading State -->
            <div id="communityLoading" class="space-y-4">
                <div class="loading-skeleton h-32 rounded-lg"></div>
                <div class="loading-skeleton h-32 rounded-lg"></div>
                <div class="loading-skeleton h-32 rounded-lg"></div>
            </div>

            <!-- Posts Container -->
            <div id="postsContainer" class="space-y-6 hidden">
                <!-- Posts will be populated here -->
            </div>

            <!-- Empty State -->
            <div id="emptyState" class="hidden text-center py-12">
                <i class="fas fa-comments text-6xl text-gray-300 mb-4"></i>
                <h3 class="text-xl font-medium text-gray-600 mb-2" data-translate>No discussions yet</h3>
                <p class="text-gray-500" data-translate>Be the first to start a conversation in the community!</p>
            </div>
        </div>
    `;

    // Setup form submission
    document.getElementById('newPostForm').addEventListener('submit', handleNewPost);
}

async function loadCommunityPosts() {
    try {
        // Show loading
        document.getElementById('communityLoading').classList.remove('hidden');
        document.getElementById('postsContainer').classList.add('hidden');
        document.getElementById('emptyState').classList.add('hidden');

        const response = await fetch('/community/posts');
        const posts = await response.json();

        if (response.ok) {
            communityPosts = posts;
            renderPosts();
        } else {
            throw new Error(posts.error || 'Failed to load community posts');
        }
    } catch (error) {
        showError('Failed to load community posts: ' + error.message);
        showEmptyState();
    }
}

function renderPosts() {
    // Hide loading
    document.getElementById('communityLoading').classList.add('hidden');

    if (communityPosts.length === 0) {
        showEmptyState();
        return;
    }

    // Show posts container
    document.getElementById('postsContainer').classList.remove('hidden');
    document.getElementById('emptyState').classList.add('hidden');

    const postsHtml = communityPosts.map(post => `
        <div class="community-post bg-white rounded-lg shadow-lg p-6">
            <div class="flex items-start justify-between mb-4">
                <div class="flex items-center space-x-3">
                    <div class="bg-green-100 p-2 rounded-full">
                        <i class="fas fa-user text-green-600"></i>
                    </div>
                    <div>
                        <h4 class="font-medium text-gray-800">${post.author}</h4>
                        <p class="text-sm text-gray-500">${formatDate(post.timestamp)}</p>
                    </div>
                </div>
                <button onclick="speakPost('${post.id}')" class="text-blue-600 hover:text-blue-700 transition-colors">
                    <i class="fas fa-volume-up"></i>
                </button>
            </div>
            
            <h3 class="text-lg font-semibold text-gray-800 mb-2" data-translate>${post.title}</h3>
            <p class="text-gray-700 mb-4" data-translate>${post.content}</p>
            
            <div class="flex items-center justify-between pt-4 border-t border-gray-200">
                <div class="flex items-center space-x-4">
                    <span class="text-sm text-gray-500">
                        <i class="fas fa-reply mr-1"></i>
                        ${post.replies ? post.replies.length : 0} <span data-translate>replies</span>
                    </span>
                </div>
                <button onclick="toggleReplies('${post.id}')" class="text-green-600 hover:text-green-700 transition-colors text-sm font-medium">
                    <span data-translate>Reply</span>
                </button>
            </div>
            
            <!-- Replies Section -->
            <div id="replies-${post.id}" class="hidden mt-4 pt-4 border-t border-gray-100">
                <!-- Reply Form -->
                <div class="mb-4">
                    <div class="flex space-x-3">
                        <input type="text" id="reply-author-${post.id}" placeholder="Your name" 
                               class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                               data-translate-placeholder="Your name">
                        <input type="text" id="reply-content-${post.id}" placeholder="Write a reply..." 
                               class="flex-2 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                               data-translate-placeholder="Write a reply...">
                        <button onclick="addReply('${post.id}')" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm">
                            <span data-translate>Reply</span>
                        </button>
                    </div>
                </div>
                
                <!-- Replies List -->
                <div id="replies-list-${post.id}" class="space-y-3">
                    ${post.replies ? post.replies.map(reply => `
                        <div class="bg-gray-50 rounded-lg p-3">
                            <div class="flex items-center justify-between mb-2">
                                <span class="font-medium text-sm text-gray-800">${reply.author}</span>
                                <span class="text-xs text-gray-500">${formatDate(reply.timestamp)}</span>
                            </div>
                            <p class="text-sm text-gray-700" data-translate>${reply.content}</p>
                        </div>
                    `).join('') : ''}
                </div>
            </div>
        </div>
    `).join('');

    document.getElementById('postsContainer').innerHTML = postsHtml;

    // Translate if needed
    if (currentLanguage !== 'en') {
        translatePage();
    }
}

function showEmptyState() {
    document.getElementById('communityLoading').classList.add('hidden');
    document.getElementById('postsContainer').classList.add('hidden');
    document.getElementById('emptyState').classList.remove('hidden');
}

async function handleNewPost(e) {
    e.preventDefault();
    
    const title = document.getElementById('postTitle').value.trim();
    const content = document.getElementById('postContent').value.trim();
    const author = document.getElementById('postAuthor').value.trim() || 'Anonymous';
    
    if (!title || !content) {
        showError('Please fill in both title and content');
        return;
    }
    
    try {
        const response = await fetch('/community/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, content, author })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Clear form
            document.getElementById('newPostForm').reset();
            
            // Add new post to the beginning of the list
            communityPosts.unshift(result);
            renderPosts();
            
            showSuccess('Post created successfully!');
        } else {
            throw new Error(result.error || 'Failed to create post');
        }
    } catch (error) {
        showError('Failed to create post: ' + error.message);
    }
}

async function addReply(postId) {
    const authorInput = document.getElementById(`reply-author-${postId}`);
    const contentInput = document.getElementById(`reply-content-${postId}`);
    
    const author = authorInput.value.trim() || 'Anonymous';
    const content = contentInput.value.trim();
    
    if (!content) {
        showError('Please enter a reply');
        return;
    }
    
    try {
        const response = await fetch(`/community/posts/${postId}/reply`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ author, content })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Clear inputs
            authorInput.value = '';
            contentInput.value = '';
            
            // Find and update the post
            const post = communityPosts.find(p => p.id === postId);
            if (post) {
                if (!post.replies) post.replies = [];
                post.replies.push(result);
                
                // Update the replies list
                const repliesList = document.getElementById(`replies-list-${postId}`);
                const replyHtml = `
                    <div class="bg-gray-50 rounded-lg p-3">
                        <div class="flex items-center justify-between mb-2">
                            <span class="font-medium text-sm text-gray-800">${result.author}</span>
                            <span class="text-xs text-gray-500">${formatDate(result.timestamp)}</span>
                        </div>
                        <p class="text-sm text-gray-700" data-translate>${result.content}</p>
                    </div>
                `;
                repliesList.insertAdjacentHTML('beforeend', replyHtml);
            }
            
            showSuccess('Reply added successfully!');
        } else {
            throw new Error(result.error || 'Failed to add reply');
        }
    } catch (error) {
        showError('Failed to add reply: ' + error.message);
    }
}

function toggleReplies(postId) {
    const repliesSection = document.getElementById(`replies-${postId}`);
    repliesSection.classList.toggle('hidden');
}

async function speakPost(postId) {
    const post = communityPosts.find(p => p.id === postId);
    if (!post) return;
    
    const textToSpeak = `${post.title}. ${post.content}`;
    
    try {
        await speakText(textToSpeak, currentLanguage);
    } catch (error) {
        showError('Text-to-speech failed: ' + error.message);
    }
}

// Export functions
window.initCommunity = initCommunity;
window.loadCommunityPosts = loadCommunityPosts;
window.toggleReplies = toggleReplies;
window.addReply = addReply;
window.speakPost = speakPost;
