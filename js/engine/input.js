export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouseX = 0;
    this.mouseY = 0;
    this.worldMouseX = 0;
    this.worldMouseY = 0;
    this.isMouseDown = false;
    this.isRightMouseDown = false;
    
    // Off-focus state: hand raised until hovering right side again
    this.isOffFocus = false;
    this.wasInTriggerZone = false;
    this.triggerZoneCooldown = 0;

    this.keys = {};
    this.initEvents();
  }

  initEvents() {
    window.addEventListener("mousemove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;

      this.mouseX = (e.clientX - rect.left) * scaleX;
      this.mouseY = (e.clientY - rect.top) * scaleY;
      this.worldMouseX = this.mouseX;
      this.worldMouseY = this.mouseY;

      // Right side trigger zone (behind turret, right 24% of screen)
      const isInTriggerZone = (this.mouseX > this.canvas.width * 0.74);

      // Trigger toggle on entering zone with debounce
      const now = performance.now();
      if (isInTriggerZone && !this.wasInTriggerZone && now > this.triggerZoneCooldown) {
        this.isOffFocus = !this.isOffFocus;
        this.triggerZoneCooldown = now + 400; // 400ms debounce
      }
      this.wasInTriggerZone = isInTriggerZone;
    });

    this.canvas.addEventListener("mousedown", (e) => {
      if (e.button === 0) {
        this.isMouseDown = true;
      } else if (e.button === 2) {
        this.isRightMouseDown = true;
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) {
        this.isMouseDown = false;
      } else if (e.button === 2) {
        this.isRightMouseDown = false;
      }
    });

    window.addEventListener("contextmenu", (e) => {
      if (e.target === this.canvas || e.target.closest("#card-hand-container") || e.target.closest("#battle-hud")) {
        e.preventDefault();
      }
    });

    window.addEventListener("keydown", (e) => {
      this.keys[e.key] = true;
    });

    window.addEventListener("keyup", (e) => {
      this.keys[e.key] = false;
    });
  }

  toggleOffFocus(forceState = null) {
    if (forceState !== null) {
      this.isOffFocus = forceState;
    } else {
      this.isOffFocus = !this.isOffFocus;
    }
  }

  isFireRequested() {
    // Only fire when NOT in off-focus mode
    return this.isMouseDown && !this.isOffFocus;
  }
}
