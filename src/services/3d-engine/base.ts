export interface GenerationOptions {
  format: 'glb' | 'gltf' | 'obj';
  quality?: 'standard' | 'hd';
}

export interface GenerationResult {
  success: boolean;
  modelUrl?: string;
  error?: string;
}

export interface I3DGenerationEngine {
  generateFromImage(imageBuffer: Buffer, options: GenerationOptions): Promise<GenerationResult>;
}