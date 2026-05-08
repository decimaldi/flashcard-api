import { Request, Response } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

interface MediaRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
}

// Configure Cloudinary storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, '/tmp'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

// Configure multer
export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'image/jpeg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não suportado'));
    }
  },
});

export const uploadAudio = async (req: MediaRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Nenhum arquivo enviado' });
      return;
    }

    const audioUrl = req.file.path;
    const duration = await getAudioDuration(audioUrl);

    res.json({
      url: audioUrl,
      duration: duration || 0,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (error: any) {
    console.error('Upload audio error:', error);
    res.status(500).json({ error: 'Erro ao fazer upload de áudio' });
  }
};

export const generateAudio = async (req: MediaRequest, res: Response): Promise<void> => {
  try {
    const { text, language = 'pt-BR', voice = 'pt-BR-Wavenet-A' } = req.body;

    if (!text) {
      res.status(400).json({ error: 'Texto é obrigatório' });
      return;
    }

    // Note: This is a placeholder. Implement with Google Cloud TTS or OpenAI TTS
    // For now, return a placeholder response
    res.json({
      message: 'Funcionalidade de geração de áudio em desenvolvimento',
      text,
      language,
      voice,
    });
  } catch (error: any) {
    console.error('Generate audio error:', error);
    res.status(500).json({ error: 'Erro ao gerar áudio' });
  }
};

export const uploadImage = async (req: MediaRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Nenhuma imagem enviada' });
      return;
    }

    const imageUrl = req.file.path;

    // Get image dimensions
    const dimensions = await getImageDimensions(imageUrl);

    res.json({
      url: imageUrl,
      width: dimensions.width,
      height: dimensions.height,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (error: any) {
    console.error('Upload image error:', error);
    res.status(500).json({ error: 'Erro ao fazer upload de imagem' });
  }
};

// Helper functions (placeholders)
async function getAudioDuration(audioUrl: string): Promise<number | null> {
  // Implement with fluent-ffmpeg or similar
  return null;
}

async function getImageDimensions(imageUrl: string): Promise<{ width: number; height: number }> {
  // Implement with sharp or similar
  return { width: 0, height: 0 };
}
