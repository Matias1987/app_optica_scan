package com.escanerdatos.ocr

import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DniOcrModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DniOcr")

    AsyncFunction("recognize") { uri: String, promise: Promise ->
      val context = checkNotNull(appContext.reactContext)
      val image = InputImage.fromFilePath(context, Uri.parse(uri))
      val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)

      recognizer.process(image).addOnCompleteListener { task ->
        recognizer.close()
        if (task.isSuccessful) {
          promise.resolve(task.result.text)
        } else {
          promise.reject("OCR_FAILED", "No se pudo leer el documento.", task.exception)
        }
      }
    }
  }
}
