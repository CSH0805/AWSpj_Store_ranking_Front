// API 기본 URL
const API_URL = 'http://project20616-alb-1426272347.ap-northeast-2.elb.amazonaws.com';

// 전역 변수
let items = [];

// 메달 가져오기
function getMedal(index) {
    const medals = ['🥇', '🥈', '🥉'];
    return medals[index] || (index + 1) + '위';
}

// 총 투표수 계산
function getTotalVotes() {
    return items.reduce((sum, item) => sum + item.votes, 0);
}

// 아이템 목록 불러오기
async function loadItems() {
    try {
        const response = await fetch(`${API_URL}/items`);
        items = await response.json();
        render();
    } catch (error) {
        console.error('아이템 로드 실패:', error);
    }
}

// 화면 렌더링
function render() {
    const sortedItems = [...items].sort((a, b) => b.votes - a.votes);
    
    const maxVotes = Math.max(...sortedItems.map(item => item.votes), 1);
    const totalVotes = getTotalVotes();
    
    // 총 투표수 업데이트
    document.getElementById('totalVotes').textContent = totalVotes;
    
    // 아이템 리스트 렌더링
    const itemsList = document.getElementById('itemsList');
    itemsList.innerHTML = sortedItems.map((item, index) => {
        const percentage = (item.votes / maxVotes) * 100;
        const votePercentage = totalVotes > 0 ? ((item.votes / totalVotes) * 100).toFixed(1) : 0;
        
        return `
            <div class="item ${item.hasVoted ? 'voted' : ''}" id="item-${item.id}">
                <div class="item-bar" style="width: ${percentage}%"></div>
                <div class="item-content">
                    <div class="item-left">
                        <div class="item-rank">${getMedal(index)}</div>
                        <div class="item-info">
                            <div class="item-name">${item.title}</div>
                            <div class="item-votes">${item.votes}표 (${votePercentage}%)</div>
                        </div>
                    </div>
                    <button class="vote-btn" onclick="vote(${item.id})" ${item.hasVoted ? 'disabled' : ''}>
                        ${item.hasVoted ? '투표완료 ✓' : '투표하기'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// 투표하기
async function vote(itemId) {
    try {
        const response = await fetch(`${API_URL}/items/${itemId}/vote`, {
            method: 'POST'
        });
        
        if (response.ok) {
            // 애니메이션
            const itemEl = document.getElementById(`item-${itemId}`);
            if (itemEl) {
                itemEl.classList.add('animate');
                setTimeout(() => {
                    itemEl.classList.remove('animate');
                }, 500);
            }
            
            // 데이터 다시 로드
            await loadItems();
        } else {
            alert('이미 투표하셨거나 오류가 발생했습니다.');
        }
    } catch (error) {
        console.error('투표 실패:', error);
        alert('투표 중 오류가 발생했습니다.');
    }
}

// 추가 폼 토글
function toggleAddForm() {
    const form = document.getElementById('addForm');
    form.classList.toggle('active');
    if (form.classList.contains('active')) {
        document.getElementById('newItemInput').focus();
    }
}

// 아이템 추가 (이미지 업로드는 나중에 추가)
function addItem() {
    const input = document.getElementById('newItemInput');
    const name = input.value.trim();
    
    if (!name) return;
    
    alert('아이템 추가 기능은 이미지 업로드와 함께 구현 예정입니다.');
    input.value = '';
    toggleAddForm();
}

// Enter 키 처리
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        addItem();
    }
}

// 초기 로드
loadItems();