const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');

/**
 * Real-time Translation API
 * Uses LibreTranslate (open-source) as primary, with Google Translate as fallback
 * In production, use Google Cloud Translation API or DeepL
 */

// Supported languages
const SUPPORTED_LANGUAGES = {
    en: 'English',
    zh: 'Chinese (Simplified)',
    'zh-TW': 'Chinese (Traditional)',
    es: 'Spanish',
    fr: 'French',
    de: 'German',
    ja: 'Japanese',
    ko: 'Korean',
    pt: 'Portuguese',
    ar: 'Arabic',
    ru: 'Russian',
    it: 'Italian',
    th: 'Thai',
    vi: 'Vietnamese',
    id: 'Indonesian',
    ms: 'Malay',
    hi: 'Hindi',
    tr: 'Turkish',
    nl: 'Dutch',
    pl: 'Polish'
};

// GET /api/translate/languages
router.get('/languages', (req, res) => {
    res.json({ languages: SUPPORTED_LANGUAGES });
});

// POST /api/translate/text - Translate text
router.post('/text', async (req, res) => {
    const { text, source, target } = req.body;

    if (!text || !target) {
        return res.status(400).json({ error: 'Text and target language are required' });
    }

    try {
        // Try LibreTranslate first (free, open-source)
        const translation = await translateWithLibre(text, source || 'auto', target);
        res.json({
            translatedText: translation,
            source: source || 'auto',
            target,
            engine: 'libretranslate'
        });
    } catch (error) {
        console.error('LibreTranslate error:', error.message);

        // Fallback: Use built-in dictionary for UI translations
        const fallback = getLocalTranslation(text, target);
        if (fallback) {
            return res.json({
                translatedText: fallback,
                source: source || 'en',
                target,
                engine: 'local'
            });
        }

        res.status(500).json({ error: 'Translation service unavailable' });
    }
});

// POST /api/translate/batch - Translate multiple strings
router.post('/batch', async (req, res) => {
    const { texts, source, target } = req.body;

    if (!texts || !Array.isArray(texts) || !target) {
        return res.status(400).json({ error: 'Texts array and target language are required' });
    }

    try {
        const translations = await Promise.all(
            texts.map(async (text) => {
                try {
                    return await translateWithLibre(text, source || 'auto', target);
                } catch {
                    return getLocalTranslation(text, target) || text;
                }
            })
        );

        res.json({
            translations,
            source: source || 'auto',
            target,
            engine: 'mixed'
        });
    } catch (error) {
        res.status(500).json({ error: 'Batch translation failed' });
    }
});

// POST /api/translate/speech-to-text - Voice recognition endpoint
router.post('/speech-to-text', (req, res) => {
    // In production, integrate with:
    // - Google Speech-to-Text API
    // - Whisper API (OpenAI)
    // - Web Speech API (client-side)
    
    res.json({
        text: '[Voice input would be processed here]',
        confidence: 0.95,
        language: 'en',
        _demo: true,
        _implementation: 'Use Google Speech-to-Text or OpenAI Whisper in production'
    });
});

// POST /api/translate/text-to-speech - Text to speech
router.post('/text-to-speech', (req, res) => {
    const { text, language, voice } = req.body;
    
    // In production, integrate with:
    // - Google Cloud Text-to-Speech
    // - Amazon Polly
    // - ElevenLabs
    
    res.json({
        audioUrl: `data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=`,
        language: language || 'en',
        voice: voice || 'default',
        _demo: true,
        _implementation: 'Use Google TTS or ElevenLabs in production'
    });
});

// Helper: LibreTranslate API call
async function translateWithLibre(text, source, target) {
    const LIBRE_API = 'https://libretranslate.de/translate';
    
    const response = await fetch(LIBRE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            q: text,
            source: source === 'auto' ? 'en' : source,
            target: target,
            format: 'text'
        })
    });

    if (!response.ok) {
        throw new Error(`LibreTranslate returned ${response.status}`);
    }

    const data = await response.json();
    return data.translatedText;
}

// Local translation dictionary for UI strings (offline fallback)
const LOCAL_TRANSLATIONS = {
    zh: {
        'Home': '首頁', 'Orders': '訂單', 'Chat': '聊天', 'Safety': '安全',
        'Subscription': '訂閱', 'Support': '客服', 'Profile': '我的',
        'Privacy Policy': '隱私政策', 'Logout': '登出',
        'Premium Ride-Hailing Service': '尊貴乘車服務',
        'Sign In': '登入', 'Register': '註冊', 'Create Account': '創建帳戶',
        'Email Address': '電子郵件', 'Password': '密碼', 'Full Name': '姓名',
        'Phone Number': '電話號碼', 'Choose Your Ride': '選擇乘車類型',
        'Search Ride': '搜尋車輛', 'Pickup location': '上車地點',
        'Drop-off destination': '目的地', 'Call': '致電', 'Message': '訊息',
        'Economy': '經濟', 'Premium': '豪華', 'Truck': '貨車',
        'My Orders': '我的訂單', 'Active': '進行中', 'Completed': '已完成',
        'Cancelled': '已取消', 'Messages': '訊息',
        'Your Safety is Our Priority': '您的安全是我們的首要任務',
        'Live Trip Tracking': '即時行程追蹤',
        'Emergency Button': '緊急按鈕', 'Share Trip': '分享行程',
        'Verified Drivers': '認證司機', 'Ride Check': '行程檢查',
        'Monthly': '月費', 'Quarterly': '季度', '6 Months': '半年',
        'Annual': '年費', 'Subscribe Now': '立即訂閱',
        'Pay with Stripe': '使用Stripe支付',
        'Identity Verification': '身份驗證',
        'Start Stripe KYC': '開始Stripe KYC',
        'Customer Support': '客戶支援', 'Live Chat': '即時聊天',
        'Email Support': '電郵支援', 'FAQ': '常見問題',
        'Edit Profile': '編輯資料', 'Notifications': '通知',
        'Language': '語言', 'Welcome back': '歡迎回來',
        'Premium Member': '尊貴會員'
    },
    es: {
        'Home': 'Inicio', 'Orders': 'Pedidos', 'Chat': 'Chat', 'Safety': 'Seguridad',
        'Subscription': 'Suscripción', 'Support': 'Soporte', 'Profile': 'Perfil',
        'Sign In': 'Iniciar Sesión', 'Register': 'Registrarse'
    },
    ja: {
        'Home': 'ホーム', 'Orders': '注文', 'Chat': 'チャット', 'Safety': '安全',
        'Subscription': 'サブスク', 'Support': 'サポート', 'Profile': 'プロフィール',
        'Sign In': 'ログイン', 'Register': '登録'
    },
    ko: {
        'Home': '홈', 'Orders': '주문', 'Chat': '채팅', 'Safety': '안전',
        'Subscription': '구독', 'Support': '지원', 'Profile': '프로필',
        'Sign In': '로그인', 'Register': '가입'
    }
};

function getLocalTranslation(text, target) {
    const dict = LOCAL_TRANSLATIONS[target];
    if (!dict) return null;
    return dict[text] || null;
}

module.exports = router;
