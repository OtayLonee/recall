<?php

return [

    'ai_key' => env('RECALL_AI_KEY'),

    'ai_base_url' => env(
        'RECALL_AI_BASE_URL',
        'https://api.groq.com/openai/v1'
    ),

    'chat_model' => env(
        'RECALL_CHAT_MODEL',
        'openai/gpt-oss-20b'
    ),

    'transcription_model' => env(
        'RECALL_TRANSCRIPTION_MODEL',
        'whisper-large-v3-turbo'
    ),

    'jitsi_domain' => env(
        'RECALL_JITSI_DOMAIN',
        'meet.jit.si'
    ),

];
