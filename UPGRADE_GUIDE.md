# XyloFinance 업그레이드 가능한 컨트랙트 가이드

## 개요

XyloFinance는 OpenZeppelin의 UUPS (Universal Upgradeable Proxy Standard) 패턴을 사용하여 업그레이드 가능한 ERC-20 토큰으로 구현되었습니다.

## 주요 특징

### ✅ 업그레이드 가능한 구조
- **UUPS Proxy Pattern**: 가스 효율적인 업그레이드 방식
- **Owner 권한**: 컨트랙트 소유자만 업그레이드 가능
- **안전한 업그레이드**: OpenZeppelin Upgrades 플러그인으로 검증

### ✅ 기본 기능
- **ERC-20 표준**: 완전한 ERC-20 호환
- **추가발행**: MINTER_ROLE을 가진 계정이 토큰 발행 가능
- **소각**: 홀더가 자신의 토큰 소각 가능
- **블랙리스트**: 특정 주소의 전송 차단
- **일시정지**: 모든 전송 일시 중단
- **스냅샷**: 특정 시점의 잔액 기록
- **락업**: 토큰 잠금 기능
- **베스팅**: 점진적 토큰 해제

## 배포 방법

### 1. 초기 배포 (프록시)

```bash
# 로컬 테스트넷
npm run deploy-proxy:local

# BSC 테스트넷
npm run deploy-proxy:testnet

# BSC 메인넷
npm run deploy-proxy:mainnet
```

### 2. 업그레이드

```bash
# 환경변수로 프록시 주소 설정
export PROXY_ADDRESS=0x1234567890123456789012345678901234567890

# 업그레이드 실행
npm run upgrade:testnet

# 또는 직접 실행
PROXY_ADDRESS=0x... npm run upgrade:testnet
```

## 컨트랙트 구조

### XyloFinance (V1)
```solidity
contract XyloFinance is 
    Initializable,
    ERC20Upgradeable, 
    ERC20BurnableUpgradeable, 
    ReentrancyGuardUpgradeable, 
    PausableUpgradeable, 
    OwnableUpgradeable, 
    AccessControlUpgradeable,
    UUPSUpgradeable
```

### XyloFinanceV2 (예시)
- **전송 수수료**: 토큰 전송 시 수수료 부과
- **에어드랍**: 가스 최적화된 대량 전송
- **긴급 회수**: 일시정지 상태에서 토큰 회수
- **소각 통계**: 소각량 추적

## 역할 기반 접근 제어

```solidity
bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
bytes32 public constant SNAPSHOT_ROLE = keccak256("SNAPSHOT_ROLE");
bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
bytes32 public constant BLACKLIST_ROLE = keccak256("BLACKLIST_ROLE");
```

## 주요 함수

### 관리자 함수
```solidity
// 토큰 발행
function mint(address to, uint256 amount) public onlyRole(MINTER_ROLE)

// 스냅샷 생성
function snapshot() public onlyRole(SNAPSHOT_ROLE) returns (uint256)

// 일시정지
function pause() public onlyRole(PAUSER_ROLE)
function unpause() public onlyRole(PAUSER_ROLE)

// 블랙리스트
function blacklist(address account) external onlyRole(BLACKLIST_ROLE)
function removeFromBlacklist(address account) external onlyRole(BLACKLIST_ROLE)
```

### 락업 & 베스팅
```solidity
// 토큰 락업
function lockTokens(address account, uint256 amount, uint256 releaseTime) external onlyOwner

// 베스팅 스케줄 생성
function createVestingSchedule(
    address beneficiary,
    uint256 totalAmount,
    uint256 startTime,
    uint256 duration,
    uint256 cliffTime
) external onlyOwner
```

### 스냅샷 조회
```solidity
// 전체 홀더의 스냅샷 잔액 조회
function getAllHoldersBalancesAt(uint256 snapshotId) external view 
    returns (address[] memory holders, uint256[] memory balances)

// 페이지네이션 조회
function getHoldersBalancesAtPaginated(
    uint256 snapshotId,
    uint256 offset,
    uint256 limit
) external view returns (address[] memory holders, uint256[] memory balances)
```

## 업그레이드 프로세스

### 1. 새 버전 개발
```solidity
// contracts/XyloFinanceV2.sol
contract XyloFinanceV2 is XyloFinance {
    // 새로운 기능 추가
    function newFeature() external {
        // 구현
    }
    
    // reinitializer로 새 변수 초기화
    function initializeV2() external reinitializer(2) {
        // V2 초기화 로직
    }
}
```

### 2. 업그레이드 검증
```bash
# 컴파일 확인
npm run compile

# 업그레이드 호환성 검증 (hardhat-upgrades가 자동 검증)
```

### 3. 업그레이드 실행
```bash
# 프록시 주소로 업그레이드
PROXY_ADDRESS=0x... npm run upgrade:testnet
```

## 보안 고려사항

### ✅ 업그레이드 권한
- **Owner만 업그레이드 가능**: `_authorizeUpgrade` 함수로 제한
- **다중서명 지갑 권장**: 업그레이드 권한을 다중서명으로 관리

### ✅ 스토리지 호환성
- **스토리지 갭**: `uint256[50] private __gap;`으로 스토리지 슬롯 예약
- **변수 순서 유지**: 기존 변수 순서 변경 금지
- **추가만 가능**: 새로운 변수는 끝에만 추가

### ✅ 초기화 보안
- **생성자 비활성화**: `_disableInitializers()` 호출
- **재초기화 방지**: `initializer`와 `reinitializer` 적절히 사용

## 배포 정보 저장

배포 시 자동으로 정보가 저장됩니다:

```
deployments/
├── hardhat-1234567890.json
├── bscTestnet-1234567890.json
└── bsc-1234567890.json

upgrades/
├── upgrade-hardhat-1234567890.json
└── upgrade-bscTestnet-1234567890.json
```

## 이벤트 모니터링

### 주요 이벤트
```solidity
event SnapshotTaken(uint256 id);
event SnapshotBalance(uint256 indexed snapshotId, address indexed account, uint256 balance);
event HolderAdded(address indexed account);
event HolderRemoved(address indexed account);
event BlacklistUpdated(address indexed account, bool blacklisted);
event TokensLocked(address indexed account, uint256 amount, uint256 releaseTime);
event VestingScheduleCreated(address indexed beneficiary, uint256 totalAmount, uint256 startTime, uint256 duration, uint256 cliffTime);
```

## 주의사항

1. **업그레이드 테스트**: 테스트넷에서 충분한 테스트 후 메인넷 적용
2. **백업**: 업그레이드 전 중요한 상태 데이터 백업
3. **공지**: 커뮤니티에 업그레이드 계획 사전 공지
4. **검증**: 업그레이드 후 모든 기능 정상 작동 확인

## 문제 해결

### 일반적인 오류

1. **"Ownable: caller is not the owner"**
   - 해결: 올바른 Owner 계정으로 업그레이드 실행

2. **"ERC1967Upgrade: new implementation is not UUPS"**
   - 해결: 새 컨트랙트가 UUPSUpgradeable을 상속하는지 확인

3. **"Address: low-level delegate call failed"**
   - 해결: 새 컨트랙트의 초기화 함수 매개변수 확인

## 더 많은 정보

- [OpenZeppelin Upgrades](https://docs.openzeppelin.com/upgrades-plugins/1.x/)
- [UUPS vs Transparent Proxy](https://docs.openzeppelin.com/contracts/4.x/api/proxy#transparent-vs-uups)
- [Hardhat Upgrades Plugin](https://www.npmjs.com/package/@openzeppelin/hardhat-upgrades)