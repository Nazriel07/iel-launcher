package com.example.iellauncher.view

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.os.Build
import android.util.AttributeSet
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import androidx.core.content.ContextCompat
import com.example.iellauncher.R

/**
 * Indeks A–Z di pinggir kanan. Tap / geser huruf untuk lompat ke posisi itu.
 */
class AlphaIndexView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    var letters: List<Char> = emptyList()
        set(value) { field = value; invalidate() }

    var activeLetter: Char? = null
        set(value) { field = value; invalidate() }

    var onLetterClicked: ((Char) -> Unit)? = null

    private val normalPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.WHITE
        textAlign = Paint.Align.CENTER
    }
    private val activePaint = Paint(normalPaint).apply {
        color = ContextCompat.getColor(context, R.color.accent)
    }

    override fun onMeasure(widthSpec: Int, heightSpec: Int) {
        val w = MeasureSpec.getSize(widthSpec)
        val h = MeasureSpec.getSize(heightSpec)
        setMeasuredDimension(w.coerceAtMost(72), h)
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        if (letters.isEmpty()) return

        val step = height.toFloat() / letters.size
        val textSize = step * 0.78f
        normalPaint.textSize = textSize
        activePaint.textSize = textSize

        val fm = normalPaint.fontMetrics
        val baselineShift = (fm.bottom - fm.top) / 2f - fm.bottom

        letters.forEachIndexed { i, letter ->
            val y = step * (i + 0.5f) + baselineShift
            val paint = if (letter == activeLetter) activePaint else normalPaint
            canvas.drawText(letter.toString(), width / 2f, y, paint)
        }
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        if (letters.isEmpty()) return super.onTouchEvent(event)
        return when (event.actionMasked) {
            MotionEvent.ACTION_DOWN, MotionEvent.ACTION_MOVE -> {
                val step = height.toFloat() / letters.size
                val index = (event.y / step).toInt().coerceIn(0, letters.lastIndex)
                val letter = letters[index]
                activeLetter = letter
                onLetterClicked?.invoke(letter)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY)
                }
                true
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> true
            else -> super.onTouchEvent(event)
        }
    }
}
