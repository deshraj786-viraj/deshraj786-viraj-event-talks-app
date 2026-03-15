document.addEventListener('DOMContentLoaded', () => {
    const scheduleContainer = document.getElementById('schedule-container');
    const searchInput = document.getElementById('search-input');
    let talks = [];

    const schedulePlan = [
        { type: 'talk' },
        { type: 'transition', duration: 10 },
        { type: 'talk' },
        { type: 'transition', duration: 10 },
        { type: 'talk' },
        { type: 'break', duration: 60, title: 'Lunch Break' },
        { type: 'talk' },
        { type: 'transition', duration: 10 },
        { type: 'talk' },
        { type: 'transition', duration: 10 },
        { type: 'talk' },
    ];

    async function init() {
        try {
            const response = await fetch('data.json');
            talks = await response.json();
            renderSchedule(talks);
        } catch (error) {
            console.error('Error fetching data:', error);
            scheduleContainer.innerHTML = '<p>Error loading schedule. Please try again later.</p>';
        }

        searchInput.addEventListener('input', () => {
            const searchTerm = searchInput.value.toLowerCase();
            const filteredTalks = talks.filter(talk => 
                talk.categories.some(category => category.toLowerCase().includes(searchTerm))
            );
            renderSchedule(filteredTalks);
        });
    }

    function renderSchedule(displayTalks) {
        scheduleContainer.innerHTML = '';
        let currentTime = new Date();
        currentTime.setHours(10, 0, 0, 0); 
        let talkIndex = 0;

        schedulePlan.forEach(item => {
            const startTime = new Date(currentTime);
            let endTime;

            if (item.type === 'talk') {
                if (talkIndex < displayTalks.length) {
                    const talk = displayTalks.find(t => talks[talkIndex] === t);
                    if(talk) {
                        endTime = new Date(startTime.getTime() + 60 * 60 * 1000);
                        scheduleContainer.appendChild(createTalkElement(talk, startTime, endTime));
                    }
                    talkIndex++;
                } else {
                    talkIndex++;
                    return;
                }
            } else if (item.type === 'transition') {
                endTime = new Date(startTime.getTime() + item.duration * 60 * 1000);
            } else if (item.type === 'break') {
                endTime = new Date(startTime.getTime() + item.duration * 60 * 1000);
                scheduleContainer.appendChild(createBreakElement(item, startTime, endTime));
            }
            
            if (endTime) {
                currentTime = new Date(endTime);
            }
        });
    }

    function createTalkElement(talk, startTime, endTime) {
        const div = document.createElement('div');
        div.className = 'schedule-item';

        const timeSlot = `${formatTime(startTime)} - ${formatTime(endTime)}`;
        const categories = talk.categories.map(cat => `<span class="category-tag">${cat}</span>`).join(' ');

        div.innerHTML = `
            <div class="time-slot">${timeSlot}</div>
            <div class="talk-details">
                <h2>${talk.title}</h2>
                <p class="speakers">by ${talk.speakers.join(', ')}</p>
                <p>${talk.description}</p>
                <div class="categories">${categories}</div>
            </div>
        `;
        return div;
    }

    function createBreakElement(item, startTime, endTime) {
        const div = document.createElement('div');
        div.className = 'schedule-item';
        const timeSlot = `${formatTime(startTime)} - ${formatTime(endTime)}`;

        div.innerHTML = `
            <div class="time-slot">${timeSlot}</div>
            <div class="talk-details break">
                ${item.title}
            </div>
        `;
        return div;
    }

    function formatTime(date) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    init();
});
