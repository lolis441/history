let quizData = [];
let videosData = [];
let currentSection = null;
let currentQuestionIndex = 0;
let correctAnswersCount = 0;
let completedSections = {};
let resumeState = null;
let sectionScores = {};
let currentTab = 'lessons';
let currentVideo = null;

// Function to reload user progress
function reloadUserProgress() {
    loadCompletedSections();
    loadSavedProgress();
}

function saveResumeState() {
    if (!currentSection) return;
    resumeState = {
        sectionId: currentSection.id,
        currentQuestionIndex,
        correctAnswersCount,
        timestamp: Date.now()
    };
    localStorage.setItem('resumeQuiz', JSON.stringify(resumeState));
    updateResumeButton();
}

function clearResumeState() {
    resumeState = null;
    localStorage.removeItem('resumeQuiz');
    updateResumeButton();
}

function loadSavedProgress() {
    const savedResume = localStorage.getItem('resumeQuiz');
    resumeState = savedResume ? JSON.parse(savedResume) : null;
    loadSectionScores();
    updateDashboard();
    updateResumeButton();
}

function updateResumeButton() {
    const resumeBtn = document.getElementById('resumeBtn');
    if (resumeState && quizData.length) {
        const section = quizData.find(s => s.id === resumeState.sectionId);
        const label = section ? `Resume ${section.title}` : 'Resume Last Quiz';
        resumeBtn.textContent = label;
        resumeBtn.classList.remove('hidden');
    } else {
        resumeBtn.classList.add('hidden');
    }
}

function updateDashboard() {
    const completed = Object.keys(completedSections).length;
    const total = quizData.length;
    const bestAverage = computeBestAverageScore();
    document.getElementById('dashboardCompleted').textContent = `${completed} / ${total} sections complete`;
    document.getElementById('dashboardScore').textContent = `Best average score: ${bestAverage}%`;
}

function saveSectionScore(sectionId, score) {
    const sectionKey = `sectionScore_${sectionId}`;
    const existing = parseInt(localStorage.getItem(sectionKey), 10);
    if (!existing || score > existing) {
        localStorage.setItem(sectionKey, score);
    }
    sectionScores[sectionId] = Math.max(existing || 0, score);
}

function loadSectionScores() {
    sectionScores = {};
    quizData.forEach(section => {
        const sectionKey = `sectionScore_${section.id}`;
        const savedScore = parseInt(localStorage.getItem(sectionKey), 10);
        if (!isNaN(savedScore)) {
            sectionScores[section.id] = savedScore;
        }
    });
}

function computeBestAverageScore() {
    const scores = Object.values(sectionScores);
    if (!scores.length) {
        return 0;
    }
    const total = scores.reduce((sum, score) => sum + score, 0);
    return Math.round(total / scores.length);
}

// Load quiz data
fetch('/quiz.json')
    .then(response => response.json())
    .then(data => {
        quizData = data.sections;
        loadCompletedSections();
        initializeLessonMenu();
        loadSavedProgress();
    })
    .catch(error => console.error('Error loading quiz data:', error));

// Load videos data
fetch('/videos.json')
    .then(response => response.json())
    .then(data => {
        videosData = data.videos;
        initializeVideosMenu();
    })
    .catch(error => console.error('Error loading videos data:', error));

function initializeLessonMenu() {
    const menuContainer = document.getElementById('lessonMenu');
    menuContainer.innerHTML = '';

    quizData.forEach(section => {
        const card = document.createElement('div');
        card.className = 'lesson-card' + (completedSections[section.id] ? ' completed' : '');
        card.innerHTML = `
            <h3>${section.title}</h3>
            <p>${section.description}</p>
            <span class="status">${section.quiz.length} Questions</span>
        `;
        card.onclick = () => openLesson(section.id);
        menuContainer.appendChild(card);
    });
}

function openLesson(sectionId) {
    currentSection = quizData.find(s => s.id === sectionId);
    document.getElementById('lessonMenu').classList.add('hidden');
    document.getElementById('learningView').classList.remove('hidden');
    document.getElementById('quizView').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');

    document.getElementById('lessonTitle').textContent = currentSection.title;
    document.getElementById('lessonDescription').textContent = currentSection.description;

    // Set image based on section
    const images = {
        1: 'https://via.placeholder.com/600x400?text=Pre-Colonial+Rwanda',
        2: 'https://via.placeholder.com/600x400?text=Colonial+Period',
        3: 'https://via.placeholder.com/600x400?text=1994+Genocide',
        4: 'https://via.placeholder.com/600x400?text=Post-Genocide+Era'
    };
    document.getElementById('lessonImage').src = images[sectionId] || 'https://via.placeholder.com/600x400';

    // Set lesson content
    const lessonTexts = {
        1: `
            <h3>Pre-Colonial Era (Before 1897)</h3>
            <p>Rwanda's history before European colonization was rich and complex. The Kingdom of Rwanda emerged as a powerful state with a hierarchical society.</p>
            <p><strong>Social Structure:</strong> Society was organized around cattle ownership and agriculture. The Tutsi were traditionally pastoralists, the Hutu were farmers, and the Twa were hunter-gatherers.</p>
            <p><strong>Key Figures:</strong> Kings like Kigeli IV ruled the kingdom with significant power and influence.</p>
            <p><strong>Cultural Development:</strong> Rwanda had developed complex systems of governance, trade networks, and cultural practices that made it one of the most organized kingdoms in the region.</p>
        `,
        2: `
            <h3>Colonial Period (1897-1962)</h3>
            <p>European colonization fundamentally changed Rwanda's trajectory. Germany colonized Rwanda in 1897, beginning the colonial era.</p>
            <p><strong>German Rule (1897-1916):</strong> Germany established control over the territory, maintaining existing power structures while extracting resources.</p>
            <p><strong>Belgian Mandate (1916-1962):</strong> After World War I, Belgium took control as a League of Nations mandate. Belgium introduced identity cards that classified people by ethnicity, deepening divisions that would have lasting consequences.</p>
            <p><strong>Impact:</strong> Colonial policies exacerbated ethnic tensions and created rigid ethnic categories that had not been as strictly enforced before colonization.</p>
        `,
        3: `
            <h3>The 1994 Genocide</h3>
            <p>The Rwandan Genocide of 1994 was one of the most tragic events of the 20th century. In just 100 days, approximately 800,000 people were killed.</p>
            <p><strong>Trigger:</strong> On April 6, 1994, President Habyarimana's plane was shot down, triggering systematic violence.</p>
            <p><strong>The Violence:</strong> Hutu extremists, aided by militia groups and ordinary citizens, systematically targeted Tutsis and moderate Hutus. Neighbors killed neighbors, and the violence spread rapidly.</p>
            <p><strong>International Response:</strong> The international community was slow to respond. The UN Security Council actually reduced the UN peacekeeping force in Rwanda during the genocide.</p>
            <p><strong>End of Genocide:</strong> The genocide ended when the RPF (Rwandan Patriotic Front) led by Paul Kagame took military control of the country in July 1994.</p>
        `,
        4: `
            <h3>Post-Genocide Era (1994-Present)</h3>
            <p>After the genocide, Rwanda faced the enormous task of recovery, reconciliation, and rebuilding.</p>
            <p><strong>Leadership:</strong> Paul Kagame and the RPF took control, establishing a new government focused on unity and development.</p>
            <p><strong>International Justice:</strong> The International Criminal Tribunal for Rwanda (ICTR) was established to prosecute genocide perpetrators. Domestically, Rwanda's Gacaca courts allowed communities to pursue reconciliation.</p>
            <p><strong>Economic Development:</strong> Rwanda has achieved remarkable economic growth, often called the "African Tiger" for its rapid development.</p>
            <p><strong>Technology & Innovation:</strong> Rwanda has become a leader in information and communication technology (ICT) in Africa, with initiatives like the One Laptop Per Child program.</p>
            <p><strong>International Role:</strong> Rwanda has become active in peacekeeping missions and international relations, rehabilitating its image on the world stage.</p>
        `
    };
    document.getElementById('lessonText').innerHTML = lessonTexts[sectionId] || '';
}

function goBackToMenu() {
    document.getElementById('lessonMenu').classList.remove('hidden');
    document.getElementById('learningView').classList.add('hidden');
    document.getElementById('quizView').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
}

function goBackToLearning() {
    document.getElementById('learningView').classList.remove('hidden');
    document.getElementById('quizView').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
}

function startQuiz() {
    if (!currentSection) return;

    currentQuestionIndex = 0;
    correctAnswersCount = 0;

    document.getElementById('learningView').classList.add('hidden');
    document.getElementById('quizView').classList.remove('hidden');
    document.getElementById('quizTitle').textContent = currentSection.title;
    document.getElementById('totalQuestions').textContent = currentSection.quiz.length;

    loadQuestion();
}

function loadQuestion() {
    if (currentQuestionIndex >= currentSection.quiz.length) {
        showResults();
        return;
    }

    const question = currentSection.quiz[currentQuestionIndex];
    document.getElementById('questionNumber').textContent = currentQuestionIndex + 1;
    document.getElementById('questionText').textContent = question.question;
    document.getElementById('questionImage').src = question.image || '';
    const answerInput = document.getElementById('answerInput');
    answerInput.value = '';
    answerInput.disabled = false;
    answerInput.style.backgroundColor = '#f8f9fa';
    answerInput.style.borderColor = '#bdc3c7';

    document.getElementById('nextBtn').textContent = 'Submit Answer';
    document.getElementById('nextBtn').onclick = checkAnswer;
    document.getElementById('nextBtn').classList.remove('hidden');
    document.getElementById('explanationContainer').classList.add('hidden');
    saveResumeState();
}

function checkAnswer() {
    const input = document.getElementById('answerInput');
    const userAnswer = input.value.trim().toLowerCase();
    const question = currentSection.quiz[currentQuestionIndex];
    const correctAnswer = question.options[question.correct].toLowerCase();

    input.disabled = true;

    if (userAnswer === correctAnswer) {
        correctAnswersCount++;
        input.style.borderColor = '#4CAF50';
        input.style.backgroundColor = '#e8f5e8';
    } else {
        input.style.borderColor = '#f44336';
        input.style.backgroundColor = '#ffebee';
    }

    document.getElementById('explanation').textContent = question.explanation;
    document.getElementById('explanationContainer').classList.remove('hidden');
    document.getElementById('nextBtn').textContent = 'Next Question';
    document.getElementById('nextBtn').onclick = nextQuestion;
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < currentSection.quiz.length) {
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    const totalQuestions = currentSection.quiz.length;
    const percentage = Math.round((correctAnswersCount / totalQuestions) * 100);

    document.getElementById('quizView').classList.add('hidden');
    document.getElementById('quizResults').classList.remove('hidden');

    document.getElementById('scoreNumber').textContent = percentage;
    document.getElementById('correctAnswers').textContent = correctAnswersCount;
    document.getElementById('totalAnswers').textContent = totalQuestions;

    saveSectionScore(currentSection.id, percentage);
    updateDashboard();
    clearResumeState();

    let message = '';
    if (percentage === 100) {
        message = '🌟 Perfect Score! You are a Rwanda history expert!';
    } else if (percentage >= 80) {
        message = '🎉 Excellent! You really know your stuff!';
    } else if (percentage >= 60) {
        message = '👍 Good job! Keep learning to improve!';
    } else {
        message = '💪 Nice try! Review the material and try again!';
    }
    document.getElementById('resultsMessage').textContent = message;

    // Mark section as completed
    if (percentage >= 60) {
        completedSections[currentSection.id] = true;
        saveCompletedSections();
        updateProgressBar();
    }
}

function resumeLastQuiz() {
    if (!resumeState) return;
    const section = quizData.find(s => s.id === resumeState.sectionId);
    if (!section) {
        clearResumeState();
        return;
    }

    currentSection = section;
    currentQuestionIndex = resumeState.currentQuestionIndex;
    correctAnswersCount = resumeState.correctAnswersCount;

    document.getElementById('lessonMenu').classList.add('hidden');
    document.getElementById('learningView').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
    document.getElementById('quizView').classList.remove('hidden');
    document.getElementById('quizTitle').textContent = currentSection.title;
    document.getElementById('totalQuestions').textContent = currentSection.quiz.length;

    loadQuestion();
}

function retakeQuiz() {
    currentQuestionIndex = 0;
    correctAnswersCount = 0;
    startQuiz();
}

function updateProgressBar() {
    const completed = Object.keys(completedSections).length;
    const total = quizData.length;
    const percentage = (completed / total) * 100;
    document.getElementById('progressFill').style.width = percentage + '%';
    document.getElementById('completedCount').textContent = completed;
}

function saveCompletedSections() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        const userKey = 'userProgress_' + currentUser.email;
        localStorage.setItem(userKey, JSON.stringify(completedSections));
    } else {
        // For anonymous users, store in general key
        localStorage.setItem('completedSections', JSON.stringify(completedSections));
    }
}

function loadCompletedSections() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        const userKey = 'userProgress_' + currentUser.email;
        const saved = localStorage.getItem(userKey);
        if (saved) {
            completedSections = JSON.parse(saved);
        } else {
            completedSections = {};
        }
    } else {
        // For anonymous users, load from general key
        const saved = localStorage.getItem('completedSections');
        if (saved) {
            completedSections = JSON.parse(saved);
        } else {
            completedSections = {};
   

// Video functions
function switchTab(tabName) {
    currentTab = tabName;
    const lessonMenu = document.getElementById('lessonMenu');
    const videosMenu = document.getElementById('videosMenu');
    const tabBtns = document.querySelectorAll('.tab-btn');

    if (tabName === 'lessons') {
        lessonMenu.classList.remove('hidden');
        videosMenu.classList.add('hidden');
        tabBtns[0].classList.add('active');
        tabBtns[1].classList.remove('active');
    } else {
        lessonMenu.classList.add('hidden');
        videosMenu.classList.remove('hidden');
        tabBtns[0].classList.remove('active');
        tabBtns[1].classList.add('active');
    }
}

function initializeVideosMenu() {
    const menuContainer = document.getElementById('videosMenu');
    if (!menuContainer) return;

    // Group videos by section
    const videosBySection = {};
    videosData.forEach(video => {
        if (!videosBySection[video.sectionId]) {
            videosBySection[video.sectionId] = [];
        }
        videosBySection[video.sectionId].push(video);
    });

    menuContainer.innerHTML = '';

    quizData.forEach(section => {
        const sectionVideos = videosBySection[section.id] || [];
        if (sectionVideos.length > 0) {
            const sectionDiv = document.createElement('div');
            sectionDiv.className = 'video-section-group';
            
            const sectionTitle = document.createElement('h3');
            sectionTitle.className = 'video-section-title';
            sectionTitle.textContent = section.title;
            sectionDiv.appendChild(sectionTitle);

            const videosContainer = document.createElement('div');
            videosContainer.className = 'videos-container';

            sectionVideos.forEach(video => {
                const videoCard = document.createElement('div');
                videoCard.className = 'video-card';
                videoCard.innerHTML = `
                    <div class="video-thumbnail">
                        <img src="${video.thumbnail}" alt="${video.title}">
                        <div class="play-overlay">▶</div>
                        <div class="duration-badge">${video.duration}</div>
                    </div>
                    <div class="video-card-content">
                        <h4>${video.title}</h4>
                        <p>${video.description}</p>
                        <div class="video-card-actions">
                            <a href="https://www.youtube.com/watch?v=${video.videoId}" target="_blank" rel="noopener noreferrer" class="btn-link">Watch on YouTube</a>
                        </div>
                    </div>
                `;
                videoCard.onclick = () => playVideo(video.id);
                videosContainer.appendChild(videoCard);
            });

            sectionDiv.appendChild(videosContainer);
            menuContainer.appendChild(sectionDiv);
        }
    });
}

function playVideo(videoId) {
    currentVideo = videosData.find(v => v.id === videoId);
    if (!currentVideo) return;

    const videoPlayer = document.getElementById('videoPlayer');
    const videoFrame = document.getElementById('videoFrame');
    
    // Use YouTube embed URL
    const embedUrl = `https://www.youtube.com/embed/${currentVideo.videoId}?autoplay=1`;
    videoFrame.src = embedUrl;

    document.getElementById('videoTitle').textContent = currentVideo.title;
    document.getElementById('videoDescription').textContent = currentVideo.description;
    document.getElementById('videoSection').textContent = currentVideo.section;
    document.getElementById('videoDuration').textContent = `Duration: ${currentVideo.duration}`;
    const videoLink = document.getElementById('videoLink');
    videoLink.href = `https://www.youtube.com/watch?v=${currentVideo.videoId}`;
    videoLink.textContent = 'Open on YouTube';
    document.getElementById('videoTranscript').textContent = currentVideo.transcript;

    document.getElementById('videosMenu').classList.add('hidden');
    videoPlayer.classList.remove('hidden');
}

function closeVideoPlayer() {
    const videoPlayer = document.getElementById('videoPlayer');
    const videoFrame = document.getElementById('videoFrame');
    
    videoFrame.src = ''; // Stop video playback
    videoPlayer.classList.add('hidden');
    document.getElementById('videosMenu').classList.remove('hidden');
    document.getElementById('transcriptSection').classList.add('hidden');
}

function toggleTranscript() {
    const transcriptSection = document.getElementById('transcriptSection');
    const btn = event.target;
    
    if (transcriptSection.classList.contains('hidden')) {
        transcriptSection.classList.remove('hidden');
        btn.textContent = 'Hide Transcript';
    } else {
        transcriptSection.classList.add('hidden');
        btn.textContent = 'Show Transcript';
    }
}     }
    }
    updateProgressBar();
}

window.addEventListener('beforeunload', function () {
    if (currentSection && currentQuestionIndex < currentSection.quiz.length) {
        saveResumeState();
    }
});
