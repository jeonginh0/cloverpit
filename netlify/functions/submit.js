/**
 * PUBG 디스코드 클랜 가입 신청 - Netlify Serverless Function
 * 
 * 이 함수는 프론트엔드에서 전송된 신청서 데이터를 받아
 * Discord Webhook을 통해 지정된 채널로 Embed 메시지를 전송합니다.
 * 
 * 보안: Webhook URL은 환경 변수로만 접근 가능 (프론트엔드에 노출되지 않음)
 */

// 간단한 Rate Limit을 위한 인메모리 저장소
// 주의: Netlify Functions는 stateless이므로 이는 단일 인스턴스 내에서만 작동
// 프로덕션 환경에서는 Redis 등 외부 저장소 사용 권장
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1분
const RATE_LIMIT_MAX = 5; // 1분당 최대 5회

/**
 * IP 기반 Rate Limit 체크
 */
function checkRateLimit(ip) {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record) {
    rateLimitMap.set(ip, { count: 1, firstRequest: now });
    return true;
  }

  // 윈도우 시간이 지났으면 리셋
  if (now - record.firstRequest > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(ip, { count: 1, firstRequest: now });
    return true;
  }

  // 제한 초과 체크
  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }

  record.count++;
  return true;
}

/**
 * 입력 데이터 유효성 검사
 */
function validateInput(data) {
  const errors = [];

  if (!data.discordNickname || data.discordNickname.trim() === '') {
    errors.push('디스코드 닉네임이 필요합니다.');
  }

  if (!data.ingameNickname || data.ingameNickname.trim() === '') {
    errors.push('배그 인게임 닉네임이 필요합니다.');
  }

  if (!data.age || isNaN(data.age) || parseInt(data.age) < 10 || parseInt(data.age) > 100) {
    errors.push('올바른 나이를 입력해주세요.');
  }

  if (!data.tier || data.tier.trim() === '') {
    errors.push('티어/랭크를 선택해주세요.');
  }

  if (!data.playstyle || data.playstyle.trim() === '') {
    errors.push('플레이 스타일을 선택해주세요.');
  }

  if (!data.availableTime || data.availableTime.trim() === '') {
    errors.push('플레이 가능 시간을 입력해주세요.');
  }

  if (!data.introduction || data.introduction.trim() === '') {
    errors.push('자기소개를 입력해주세요.');
  } else if (data.introduction.trim().length < 10) {
    errors.push('자기소개는 최소 10자 이상 작성해주세요.');
  }

  return errors;
}

/**
 * Discord Embed 메시지 생성
 */
function createDiscordEmbed(data) {
  // PUBG 테마 색상 (주황색 계열)
  const PUBG_COLOR = 0xF7971E;

  return {
    embeds: [
      {
        title: '🎮 CloverPit [MIMM] 가입 신청서',
        description: '새로운 클랜 가입 신청이 접수되었습니다!',
        color: PUBG_COLOR,
        fields: [
          {
            name: '💬 디스코드 닉네임',
            value: data.discordNickname,
            inline: true
          },
          {
            name: '🎯 인게임 닉네임',
            value: data.ingameNickname,
            inline: true
          },
          {
            name: '📅 나이',
            value: `${data.age}세`,
            inline: true
          },
          {
            name: '🏆 티어 / 랭크',
            value: data.tier,
            inline: true
          },
          {
            name: '🎮 플레이 스타일',
            value: data.playstyle,
            inline: true
          },
          {
            name: '⏰ 플레이 가능 시간',
            value: data.availableTime,
            inline: false
          },
          {
            name: '📝 자기소개',
            value: data.introduction,
            inline: false
          }
        ],
        footer: {
          text: 'Invite to CloverPit [MIMM]',
        },
        timestamp: new Date().toISOString()
      }
    ]
  };
}

/**
 * Netlify Function Handler
 */
exports.handler = async (event, context) => {
  // CORS 헤더 설정
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // OPTIONS 요청 처리 (CORS preflight)
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // POST 요청만 허용
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        success: false,
        message: '허용되지 않는 요청 방식입니다. POST 요청만 가능합니다.'
      })
    };
  }

  // Rate Limit 체크
  const clientIP = event.headers['x-forwarded-for'] || 
                   event.headers['client-ip'] || 
                   'unknown';
  
  if (!checkRateLimit(clientIP)) {
    return {
      statusCode: 429,
      headers,
      body: JSON.stringify({
        success: false,
        message: '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.'
      })
    };
  }

  // Webhook URL 확인
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error('DISCORD_WEBHOOK_URL 환경 변수가 설정되지 않았습니다.');
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        message: '서버 설정 오류가 발생했습니다. 관리자에게 문의해주세요.'
      })
    };
  }

  // 요청 본문 파싱
  let data;
  try {
    data = JSON.parse(event.body);
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        message: '잘못된 요청 형식입니다.'
      })
    };
  }

  // 입력 데이터 유효성 검사
  const validationErrors = validateInput(data);
  if (validationErrors.length > 0) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        message: validationErrors.join(' ')
      })
    };
  }

  // XSS 방지를 위한 기본 sanitize
  const sanitizedData = {
    discordNickname: data.discordNickname.trim().substring(0, 100),
    ingameNickname: data.ingameNickname.trim().substring(0, 100),
    age: data.age.toString().trim(),
    tier: data.tier.trim().substring(0, 50),
    playstyle: data.playstyle.trim().substring(0, 50),
    availableTime: data.availableTime.trim().substring(0, 200),
    introduction: data.introduction.trim().substring(0, 1000)
  };

  // Discord Embed 생성
  const embed = createDiscordEmbed(sanitizedData);

  // Discord Webhook으로 전송
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(embed)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Discord Webhook 오류:', response.status, errorText);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          success: false,
          message: '디스코드 서버 전송에 실패했습니다. 잠시 후 다시 시도해주세요.'
        })
      };
    }

    // 성공 응답
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: '신청이 정상적으로 접수되었습니다.'
      })
    };

  } catch (error) {
    console.error('Webhook 전송 중 오류 발생:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        message: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
      })
    };
  }
};
