#!/usr/bin/env python3
import sys
import os
import time
from PyQt6.QtWidgets import (QApplication, QWidget, QVBoxLayout, QLabel, 
                             QPushButton, QListWidget, QListWidgetItem, 
                             QSystemTrayIcon, QMenu, QHBoxLayout, QFrame,
                             QGraphicsDropShadowEffect)
from PyQt6.QtCore import Qt, QTimer, QSize
from PyQt6.QtGui import QIcon, QCursor, QColor, QFont
from pynput import keyboard
import pyautogui
import pyperclip

class ClipboardApp(QWidget):
    def __init__(self):
        super().__init__()
        self.history = []
        self.max_items = 30
        self.is_active = False
        
        # Determine theme (dark or light) - simple heuristic based on env var or default to dark
        self.is_dark_mode = True 
        
        self.initUI()
        self.setup_tray()
        
        # Clipboard monitoring
        self.clipboard = QApplication.clipboard()
        self.clipboard.dataChanged.connect(self.on_clipboard_change)
        
        # Setup global hotkey Super+V (cmd+v in pynput)
        self.hotkey_listener = keyboard.GlobalHotKeys({
            '<cmd>+v': self.show_window
        })
        self.hotkey_listener.start()

    def initUI(self):
        # Frameless, translucent window that stays on top
        self.setWindowFlags(Qt.WindowType.FramelessWindowHint | 
                            Qt.WindowType.WindowStaysOnTopHint | 
                            Qt.WindowType.Tool)
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)
        self.resize(360, 500)
        
        self.layout = QVBoxLayout(self)
        self.layout.setContentsMargins(10, 10, 10, 10)
        
        self.container = QFrame(self)
        self.container.setObjectName("container")
        
        # Styling based on Windows 11 Clipboard History look
        bg_color = "rgba(32, 32, 32, 220)" if self.is_dark_mode else "rgba(243, 243, 243, 220)"
        text_color = "white" if self.is_dark_mode else "black"
        border_color = "#444" if self.is_dark_mode else "#ccc"
        item_bg = "rgba(255, 255, 255, 0.05)" if self.is_dark_mode else "rgba(0, 0, 0, 0.05)"
        item_hover = "rgba(255, 255, 255, 0.1)" if self.is_dark_mode else "rgba(0, 0, 0, 0.1)"
        
        self.container.setStyleSheet(f"""
            #container {{
                background-color: {bg_color};
                border-radius: 8px;
                border: 1px solid {border_color};
            }}
            QLabel {{ color: {text_color}; font-family: 'Segoe UI', sans-serif; }}
            QPushButton {{ 
                background-color: transparent; 
                color: {text_color}; 
                border: 1px solid {border_color}; 
                border-radius: 4px; 
                padding: 4px 12px;
                font-size: 12px;
            }}
            QPushButton:hover {{ background-color: {item_hover}; }}
            QListWidget {{
                background-color: transparent;
                border: none;
                outline: none;
            }}
            QListWidget::item {{
                background-color: {item_bg};
                border-radius: 6px;
                margin-bottom: 8px;
                padding: 12px;
                color: {text_color};
                border: 1px solid transparent;
            }}
            QListWidget::item:selected {{
                background-color: {item_hover};
                border: 1px solid #0078D7;
            }}
            QListWidget::item:hover {{
                background-color: {item_hover};
            }}
        """)
        
        # Add shadow
        shadow = QGraphicsDropShadowEffect()
        shadow.setBlurRadius(20)
        shadow.setColor(QColor(0, 0, 0, 80))
        shadow.setOffset(0, 4)
        self.container.setGraphicsEffect(shadow)
        
        self.container_layout = QVBoxLayout(self.container)
        self.container_layout.setContentsMargins(16, 16, 16, 16)
        self.container_layout.setSpacing(12)
        
        # Top Bar (Icons placeholder)
        self.top_bar = QHBoxLayout()
        self.top_bar.setSpacing(15)
        icons = ["♡", "☺", "GIF", ";-)", "Ω", "📋"]
        for i, icon_text in enumerate(icons):
            lbl = QLabel(icon_text)
            lbl.setStyleSheet(f"font-size: 16px; color: {'#0078D7' if i == 5 else text_color}; font-weight: {'bold' if i == 5 else 'normal'};")
            self.top_bar.addWidget(lbl)
        self.top_bar.addStretch()
        self.container_layout.addLayout(self.top_bar)
        
        # Header
        self.header_layout = QHBoxLayout()
        self.title_label = QLabel("Clipboard")
        self.title_label.setStyleSheet("font-size: 14px; font-weight: 600;")
        self.clear_btn = QPushButton("Clear all")
        self.clear_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.clear_btn.clicked.connect(self.clear_history)
        self.clear_btn.hide()
        
        self.header_layout.addWidget(self.title_label)
        self.header_layout.addStretch()
        self.header_layout.addWidget(self.clear_btn)
        self.container_layout.addLayout(self.header_layout)
        
        # List
        self.list_widget = QListWidget()
        self.list_widget.setWordWrap(True)
        self.list_widget.setVerticalScrollMode(QListWidget.ScrollMode.ScrollPerPixel)
        self.list_widget.itemClicked.connect(self.on_item_clicked)
        self.list_widget.hide()
        self.container_layout.addWidget(self.list_widget)
        
        # Welcome screen
        self.welcome_widget = QWidget()
        self.welcome_layout = QVBoxLayout(self.welcome_widget)
        self.welcome_layout.setSpacing(15)
        
        self.welcome_icon = QLabel("📋")
        self.welcome_icon.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.welcome_icon.setStyleSheet("font-size: 48px;")
        
        self.welcome_title = QLabel("Let's get started")
        self.welcome_title.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.welcome_title.setStyleSheet("font-size: 16px; font-weight: bold;")
        
        self.welcome_desc = QLabel("Turn on clipboard history to copy and view multiple items.")
        self.welcome_desc.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.welcome_desc.setWordWrap(True)
        self.welcome_desc.setStyleSheet("font-size: 13px; color: #aaa;")
        
        self.turn_on_btn = QPushButton("Turn on")
        self.turn_on_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.turn_on_btn.setStyleSheet(f"""
            QPushButton {{
                background-color: {'#333' if self.is_dark_mode else '#e0e0e0'};
                border: 1px solid {'#555' if self.is_dark_mode else '#ccc'};
                padding: 8px 24px;
                border-radius: 4px;
                font-weight: 500;
            }}
            QPushButton:hover {{ background-color: {'#444' if self.is_dark_mode else '#d0d0d0'}; }}
        """)
        self.turn_on_btn.clicked.connect(self.turn_on)
        
        self.welcome_layout.addStretch()
        self.welcome_layout.addWidget(self.welcome_icon)
        self.welcome_layout.addWidget(self.welcome_title)
        self.welcome_layout.addWidget(self.welcome_desc)
        self.welcome_layout.addWidget(self.turn_on_btn, alignment=Qt.AlignmentFlag.AlignCenter)
        self.welcome_layout.addStretch()
        
        self.container_layout.addWidget(self.welcome_widget)
        self.layout.addWidget(self.container)

    def setup_tray(self):
        self.tray_icon = QSystemTrayIcon(self)
        # Try to use standard edit-copy icon, fallback to a simple text icon if not available
        icon = QIcon.fromTheme("edit-copy")
        if icon.isNull():
            # Create a simple colored square as fallback
            pixmap = QIcon().pixmap(32, 32)
            pixmap.fill(QColor("blue"))
            icon = QIcon(pixmap)
            
        self.tray_icon.setIcon(icon)
        self.tray_icon.setToolTip("Linux Clipboard History")
        
        tray_menu = QMenu()
        show_action = tray_menu.addAction("Show History (Super+V)")
        show_action.triggered.connect(self.show_window)
        
        toggle_theme_action = tray_menu.addAction("Toggle Theme")
        toggle_theme_action.triggered.connect(self.toggle_theme)
        
        tray_menu.addSeparator()
        quit_action = tray_menu.addAction("Quit")
        quit_action.triggered.connect(QApplication.instance().quit)
        
        self.tray_icon.setContextMenu(tray_menu)
        self.tray_icon.show()

    def toggle_theme(self):
        self.is_dark_mode = not self.is_dark_mode
        # Re-init UI styles
        self.initUI()
        if self.is_active:
            self.welcome_widget.hide()
            self.list_widget.show()
            self.clear_btn.show()
            self.update_list()

    def turn_on(self):
        self.is_active = True
        self.welcome_widget.hide()
        self.list_widget.show()
        self.clear_btn.show()
        
        # Add current clipboard if any
        current_text = pyperclip.paste()
        if current_text:
            self.add_to_history(current_text)

    def on_clipboard_change(self):
        if not self.is_active:
            return
        
        # Small delay to ensure clipboard is fully populated
        QTimer.singleShot(100, self._process_clipboard)

    def _process_clipboard(self):
        text = pyperclip.paste()
        if text and text.strip():
            # Don't add if it's the exact same as the most recent item
            if not self.history or self.history[0] != text:
                self.add_to_history(text)

    def add_to_history(self, text):
        # Remove if already exists to move it to top
        if text in self.history:
            self.history.remove(text)
            
        self.history.insert(0, text)
        
        # Keep only max_items
        if len(self.history) > self.max_items:
            self.history = self.history[:self.max_items]
            
        self.update_list()

    def update_list(self):
        self.list_widget.clear()
        for item in self.history:
            # Format display text (truncate if too long, replace newlines)
            display_text = item.replace('\n', ' ↵ ')
            if len(display_text) > 150:
                display_text = display_text[:147] + "..."
                
            list_item = QListWidgetItem(display_text)
            list_item.setData(Qt.ItemDataRole.UserRole, item)
            
            # Set font
            font = QFont("Segoe UI", 10)
            list_item.setFont(font)
            
            self.list_widget.addItem(list_item)

    def clear_history(self):
        self.history.clear()
        self.update_list()

    def on_item_clicked(self, item):
        text = item.data(Qt.ItemDataRole.UserRole)
        self.hide()
        
        # Copy to clipboard
        pyperclip.copy(text)
        
        # Simulate Ctrl+V to paste into the active window
        # Small delay to allow window to hide and focus to return to previous app
        QTimer.singleShot(200, self._simulate_paste)

    def _simulate_paste(self):
        pyautogui.hotkey('ctrl', 'v')

    def show_window(self):
        # Position near mouse cursor but keep within screen bounds
        pos = QCursor.pos()
        screen = QApplication.screenAt(pos)
        if screen:
            screen_geom = screen.geometry()
            x = pos.x() - self.width() // 2
            y = pos.y() - 20
            
            # Adjust if going off screen
            if x < screen_geom.left(): x = screen_geom.left() + 10
            if x + self.width() > screen_geom.right(): x = screen_geom.right() - self.width() - 10
            if y < screen_geom.top(): y = screen_geom.top() + 10
            if y + self.height() > screen_geom.bottom(): y = screen_geom.bottom() - self.height() - 10
            
            self.move(x, y)
            
        self.showNormal()
        self.activateWindow()

    def focusOutEvent(self, event):
        # Hide when clicking outside
        self.hide()
        super().focusOutEvent(event)

if __name__ == '__main__':
    # Ensure X11/Wayland compatibility
    os.environ["QT_QPA_PLATFORM"] = "xcb" # Force X11 for better global hotkey support on Mint
    
    app = QApplication(sys.argv)
    app.setQuitOnLastWindowClosed(False) # Keep running in tray
    
    ex = ClipboardApp()
    
    # Run the event loop
    sys.exit(app.exec())
