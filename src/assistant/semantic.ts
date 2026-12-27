import { embeddingModel } from './embeddings'

let extractor: Promise<import('@huggingface/transformers').FeatureExtractionPipeline> | undefined
export async function embedQuestion(text: string): Promise<number[]> {
  if (!extractor) {
    extractor = import('@huggingface/transformers').then(async ({ pipeline, env }) => {
      env.allowLocalModels = true
      env.allowRemoteModels = false
      env.localModelPath = new URL('models/', document.baseURI).href
      if (env.backends.onnx.wasm) {
        env.backends.onnx.wasm.numThreads = 1
        env.backends.onnx.wasm.wasmPaths = {
          mjs: new URL('../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.mjs', import.meta.url).href,
          wasm: new URL('../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm', import.meta.url).href,
        }
      }
      return pipeline('feature-extraction', embeddingModel, { dtype: 'q8', device: 'wasm' })
    }).catch(error => { extractor = undefined; throw error })
  }
  const model = await extractor
  const result = await model(text, { pooling: 'mean', normalize: true })
  return Array.from(result.data, Number)
}
