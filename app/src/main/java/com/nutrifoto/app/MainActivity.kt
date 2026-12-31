package com.nutrifoto.app

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.ContentValues
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView

private const val APP_URL = "https://nutrifoto-8oc.pages.dev/"

class MainActivity : ComponentActivity() {
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null
    private var pendingCameraUri: Uri? = null
    private var appWebView: WebView? = null

    private val galleryPicker = registerForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri ->
        deliverImage(uri)
    }

    private val cameraCapture = registerForActivityResult(
        ActivityResultContracts.TakePicture()
    ) { saved ->
        val uri = if (saved) pendingCameraUri else null
        if (!saved) pendingCameraUri?.let {
            runCatching { contentResolver.delete(it, null, null) }
        }
        pendingCameraUri = null
        deliverImage(uri)
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            NutriFotoWebApp(
                onWebViewReady = { webView -> appWebView = webView },
                onChooseImage = { callback -> openImageOptions(callback) }
            )
        }
    }

    private fun deliverImage(uri: Uri?) {
        fileChooserCallback?.onReceiveValue(uri?.let { arrayOf(it) })
        fileChooserCallback = null
    }

    private fun openImageOptions(callback: ValueCallback<Array<Uri>>) {
        fileChooserCallback?.onReceiveValue(null)
        fileChooserCallback = callback

        AlertDialog.Builder(this)
            .setTitle("Adicionar foto da refeição")
            .setItems(arrayOf("📷 Tirar foto com a câmera", "🖼️ Escolher da galeria")) { dialog, which ->
                dialog.dismiss()
                when (which) {
                    0 -> takePhoto()
                    1 -> galleryPicker.launch("image/*")
                    else -> deliverImage(null)
                }
            }
            .setOnCancelListener { deliverImage(null) }
            .show()
    }

    private fun takePhoto() {
        val uri = contentResolver.insert(
            MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
            ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, "NutriFoto_${System.currentTimeMillis()}.jpg")
                put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
            }
        )

        if (uri == null) {
            deliverImage(null)
            AlertDialog.Builder(this)
                .setMessage("Não foi possível preparar o armazenamento da foto. Verifique o espaço disponível e tente novamente.")
                .setPositiveButton("OK", null)
                .show()
            return
        }

        pendingCameraUri = uri
        cameraCapture.launch(uri)
    }

    override fun onBackPressed() {
        val webView = appWebView
        if (webView?.canGoBack() == true) webView.goBack()
        else super.onBackPressed()
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun NutriFotoWebApp(
    onWebViewReady: (WebView) -> Unit,
    onChooseImage: (ValueCallback<Array<Uri>>) -> Unit
) {
    AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { context ->
            WebView(context).apply {
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                settings.allowFileAccess = true
                settings.mediaPlaybackRequiresUserGesture = true
                webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        view: WebView,
                        request: WebResourceRequest
                    ): Boolean = !request.url.host.orEmpty().endsWith("pages.dev")
                }
                webChromeClient = object : WebChromeClient() {
                    override fun onShowFileChooser(
                        webView: WebView,
                        filePathCallback: ValueCallback<Array<Uri>>,
                        fileChooserParams: FileChooserParams
                    ): Boolean {
                        onChooseImage(filePathCallback)
                        return true
                    }
                }
                onWebViewReady(this)
                loadUrl(APP_URL)
            }
        }
    )
}
