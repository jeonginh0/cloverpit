import { useState } from 'react'

// 티어/랭크 옵션
const TIER_OPTIONS = [
  '브론즈',
  '실버',
  '골드',
  '플래티넘',
  '다이아몬드',
  '마스터',
  '언랭크'
]

// 플레이 스타일 옵션
const PLAYSTYLE_OPTIONS = [
  '공격적 (프래깅)',
  '수비적 (서포트)',
  '밸런스형',
  '저격수',
  '돌격수',
  '정찰/스카우터'
]

// 초기 폼 상태
const initialFormState = {
  discordNickname: '',
  ingameNickname: '',
  age: '',
  tier: '',
  playstyle: '',
  availableTime: '',
  introduction: ''
}

function App() {
  const [formData, setFormData] = useState(initialFormState)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState(null) // 'success' | 'error' | null
  const [errorMessage, setErrorMessage] = useState('')

  // 입력 값 변경 핸들러
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // 입력 시 해당 필드 에러 제거
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  // 폼 유효성 검사
  const validateForm = () => {
    const newErrors = {}

    if (!formData.discordNickname.trim()) {
      newErrors.discordNickname = '디스코드 닉네임을 입력해주세요.'
    }

    if (!formData.ingameNickname.trim()) {
      newErrors.ingameNickname = '배그 인게임 닉네임을 입력해주세요.'
    }

    if (!formData.age.trim()) {
      newErrors.age = '나이를 입력해주세요.'
    } else if (isNaN(formData.age) || parseInt(formData.age) < 10 || parseInt(formData.age) > 100) {
      newErrors.age = '올바른 나이를 입력해주세요. (10-100)'
    }

    if (!formData.tier) {
      newErrors.tier = '티어/랭크를 선택해주세요.'
    }

    if (!formData.playstyle) {
      newErrors.playstyle = '선호 플레이 스타일을 선택해주세요.'
    }

    if (!formData.availableTime.trim()) {
      newErrors.availableTime = '플레이 가능 시간을 입력해주세요.'
    }

    if (!formData.introduction.trim()) {
      newErrors.introduction = '자기소개를 입력해주세요.'
    } else if (formData.introduction.trim().length < 10) {
      newErrors.introduction = '자기소개는 최소 10자 이상 작성해주세요.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // 폼 제출 핸들러
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // 유효성 검사
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setSubmitStatus(null)
    setErrorMessage('')

    try {
      const response = await fetch('/.netlify/functions/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setSubmitStatus('success')
        setFormData(initialFormState) // 폼 초기화
      } else {
        setSubmitStatus('error')
        setErrorMessage(data.message || '신청 처리 중 오류가 발생했습니다.')
      }
    } catch (error) {
      setSubmitStatus('error')
      setErrorMessage('서버 연결에 실패했습니다. 잠시 후 다시 시도해주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 폼 초기화
  const handleReset = () => {
    setFormData(initialFormState)
    setErrors({})
    setSubmitStatus(null)
    setErrorMessage('')
  }

  return (
    <div className="app-container">
      <div className="form-wrapper">
        {/* 헤더 */}
        <header className="form-header">
          <div className="logo">
            <span className="logo-icon">🎮</span>
            <h1>CloverPit [MIMM]</h1>
          </div>
          <p className="subtitle">클랜 & 디스코드 서버 가입 신청서</p>
        </header>

        {/* 성공 메시지 */}
        {submitStatus === 'success' && (
          <div className="alert alert-success">
            <span className="alert-icon">✅</span>
            <div>
              <strong>신청이 정상적으로 접수되었습니다!</strong>
              <p>디스코드 서버에서 확인 후 연락드리겠습니다.</p>
            </div>
          </div>
        )}

        {/* 에러 메시지 */}
        {submitStatus === 'error' && (
          <div className="alert alert-error">
            <span className="alert-icon">❌</span>
            <div>
              <strong>오류가 발생했습니다</strong>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}

        {/* 신청 폼 */}
        <form onSubmit={handleSubmit} className="application-form">
          {/* 디스코드 닉네임 */}
          <div className="form-group">
            <label htmlFor="discordNickname">
              <span className="label-icon">💬</span>
              디스코드 닉네임 <span className="required">*</span>
            </label>
            <input
              type="text"
              id="discordNickname"
              name="discordNickname"
              value={formData.discordNickname}
              onChange={handleChange}
              placeholder="예: PlayerOne#1234"
              className={errors.discordNickname ? 'error' : ''}
              disabled={isSubmitting}
            />
            {errors.discordNickname && (
              <span className="error-message">{errors.discordNickname}</span>
            )}
          </div>

          {/* 배그 인게임 닉네임 */}
          <div className="form-group">
            <label htmlFor="ingameNickname">
              <span className="label-icon">🎯</span>
              배그 인게임 닉네임 <span className="required">*</span>
            </label>
            <input
              type="text"
              id="ingameNickname"
              name="ingameNickname"
              value={formData.ingameNickname}
              onChange={handleChange}
              placeholder="예: PUBG_Master"
              className={errors.ingameNickname ? 'error' : ''}
              disabled={isSubmitting}
            />
            {errors.ingameNickname && (
              <span className="error-message">{errors.ingameNickname}</span>
            )}
          </div>

          {/* 나이 */}
          <div className="form-group">
            <label htmlFor="age">
              <span className="label-icon">📅</span>
              나이 <span className="required">*</span>
            </label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="예: 25"
              min="10"
              max="100"
              className={errors.age ? 'error' : ''}
              disabled={isSubmitting}
            />
            {errors.age && (
              <span className="error-message">{errors.age}</span>
            )}
          </div>

          {/* 티어/랭크 */}
          <div className="form-group">
            <label htmlFor="tier">
              <span className="label-icon">🏆</span>
              티어 / 랭크 <span className="required">*</span>
            </label>
            <select
              id="tier"
              name="tier"
              value={formData.tier}
              onChange={handleChange}
              className={errors.tier ? 'error' : ''}
              disabled={isSubmitting}
            >
              <option value="">티어를 선택해주세요</option>
              {TIER_OPTIONS.map(tier => (
                <option key={tier} value={tier}>{tier}</option>
              ))}
            </select>
            {errors.tier && (
              <span className="error-message">{errors.tier}</span>
            )}
          </div>

          {/* 선호 플레이 스타일 */}
          <div className="form-group">
            <label htmlFor="playstyle">
              <span className="label-icon">🎮</span>
              선호 플레이 스타일 <span className="required">*</span>
            </label>
            <select
              id="playstyle"
              name="playstyle"
              value={formData.playstyle}
              onChange={handleChange}
              className={errors.playstyle ? 'error' : ''}
              disabled={isSubmitting}
            >
              <option value="">플레이 스타일을 선택해주세요</option>
              {PLAYSTYLE_OPTIONS.map(style => (
                <option key={style} value={style}>{style}</option>
              ))}
            </select>
            {errors.playstyle && (
              <span className="error-message">{errors.playstyle}</span>
            )}
          </div>

          {/* 플레이 가능 시간 */}
          <div className="form-group">
            <label htmlFor="availableTime">
              <span className="label-icon">⏰</span>
              플레이 가능 시간 <span className="required">*</span>
            </label>
            <input
              type="text"
              id="availableTime"
              name="availableTime"
              value={formData.availableTime}
              onChange={handleChange}
              placeholder="예: 평일 저녁 8시 ~ 12시, 주말 자유"
              className={errors.availableTime ? 'error' : ''}
              disabled={isSubmitting}
            />
            {errors.availableTime && (
              <span className="error-message">{errors.availableTime}</span>
            )}
          </div>

          {/* 자기소개 */}
          <div className="form-group">
            <label htmlFor="introduction">
              <span className="label-icon">📝</span>
              자기소개 <span className="required">*</span>
            </label>
            <textarea
              id="introduction"
              name="introduction"
              value={formData.introduction}
              onChange={handleChange}
              placeholder="간단한 자기소개와 클랜에 가입하려는 이유를 작성해주세요. (최소 10자)"
              rows="4"
              className={errors.introduction ? 'error' : ''}
              disabled={isSubmitting}
            />
            {errors.introduction && (
              <span className="error-message">{errors.introduction}</span>
            )}
            <span className="char-count">{formData.introduction.length}자</span>
          </div>

          {/* 버튼 영역 */}
          <div className="form-actions">
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              초기화
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  전송 중입니다...
                </>
              ) : (
                '신청서 제출'
              )}
            </button>
          </div>
        </form>

        {/* 푸터 */}
        <footer className="form-footer">
          <p>© 2026 PUBG 클랜 모집. 모든 권리 보유.</p>
          <p className="disclaimer">
            제출된 정보는 클랜 가입 심사 목적으로만 사용됩니다.
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App
