class ImageEditor {
    constructor() {
        this.images = [];
        this.currentImageIndex = 0;
        this.currentPage = 1;
        this.currentTool = 'select';
        this.currentFilter = 'none';
        this.isEditing = false;
        this.cropData = null;
        
        this.initializeElements();
        this.bindEvents();
        this.updateUI();
        this.loadSampleImages();
        
        // Initialize canvas
        this.drawEmptyCanvas();
        
        this.setupResizeListener();
        
        // Setup canvas click events
        this.setupCanvasEvents();
    }

    initializeElements() {
        // Page elements
        this.pages = document.querySelectorAll('.page');
        this.currentPageSpan = document.getElementById('currentPage');
        this.totalPagesSpan = document.getElementById('totalPages');

        // Page 1 elements
        this.displayCanvas = document.getElementById('displayCanvas');
        this.displayCtx = this.displayCanvas ? this.displayCanvas.getContext('2d') : null;
        
        // Debug canvas
        if (this.displayCanvas) {
            console.log('Canvas found:', this.displayCanvas);
            console.log('Canvas dimensions:', this.displayCanvas.width, 'x', this.displayCanvas.height);
        } else {
            console.error('Canvas not found!');
        }
        this.imageTitle = document.getElementById('imageTitle');
        this.imageDescription = document.getElementById('imageDescription');
        this.prevImageBtn = document.getElementById('prevImageBtn');
        this.nextImageBtn = document.getElementById('nextImageBtn');
        this.galleryItems = document.querySelectorAll('.gallery-item');

        // Page 2 elements
        this.textInput = document.getElementById('textInput');
        this.previewText = document.getElementById('previewText');
        this.fontFamily = document.getElementById('fontFamily');
        this.fontWeight = document.getElementById('fontWeight');
        this.fontSize = document.getElementById('fontSize');
        this.textColor = document.getElementById('textColor');
        this.lineHeight = document.getElementById('lineHeight');
        this.lineHeightValue = document.getElementById('lineHeightValue');
        this.alignBtns = document.querySelectorAll('.align-btn');
        this.backToPage1 = document.getElementById('backToPage1');

        // Page 3 elements
        this.cardMainText = document.getElementById('cardMainText');
        this.cardNewText = document.getElementById('cardNewText');
        this.addTextBtn = document.getElementById('addTextBtn');
        this.addImageBtn = document.getElementById('addImageBtn');
        this.textEditingSection = document.getElementById('textEditingSection');
        this.imageEditingSection = document.getElementById('imageEditingSection');
        this.cardTextInput = document.getElementById('cardTextInput');
        this.cardFontFamily = document.getElementById('cardFontFamily');
        this.cardFontSize = document.getElementById('cardFontSize');
        this.cardFontSizeValue = document.getElementById('cardFontSizeValue');
        this.cardTextColor = document.getElementById('cardTextColor');
        this.imageFileInput = document.getElementById('imageFileInput');
        this.imageUploadArea = document.getElementById('imageUploadArea');

        // Navigation buttons
        this.prevPageBtn = document.getElementById('prevPageBtn');
        this.nextPageBtn = document.getElementById('nextPageBtn');
        this.prevPageBtn3 = document.getElementById('prevPageBtn3');
        this.nextPageBtn3 = document.getElementById('nextPageBtn3');

        // Action buttons
        this.saveBtn = document.getElementById('saveBtn');
        this.exportBtn = document.getElementById('exportBtn');
        this.saveCardBtn = document.getElementById('saveCardBtn');
        this.exportCardBtn = document.getElementById('exportCardBtn');
        
        // Canvas editing controls
        this.toolBtns = document.querySelectorAll('.tool-btn');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.resetChangesBtn = document.getElementById('resetChangesBtn');
        this.saveImageBtn = document.getElementById('saveImageBtn');
        
        // Text editing controls
        this.textEditingSection = document.getElementById('textEditingSection');
        this.canvasTextInput = document.getElementById('canvasTextInput');
        this.canvasFontFamily = document.getElementById('canvasFontFamily');
        this.canvasFontSize = document.getElementById('canvasFontSize');
        this.canvasFontSizeValue = document.getElementById('canvasFontSizeValue');
        this.canvasTextColor = document.getElementById('canvasTextColor');
        this.addTextToCanvas = document.getElementById('addTextToCanvas');
        this.deleteSelectedText = document.getElementById('deleteSelectedText');
        this.posBtns = document.querySelectorAll('.pos-btn');
        this.styleBtns = document.querySelectorAll('.style-btn');
        
        // Text properties
        this.textProperties = {
            content: "We invite you and your family's gracious presence and blessing",
            fontFamily: 'Arial',
            fontSize: 24,
            color: '#8B4513',
            position: 'center',
            style: 'normal'
        };
        
        // Text selection
        this.selectedText = null;
        this.textElements = [];

        // Toast container
        this.toastContainer = document.getElementById('toastContainer');
    }

    bindEvents() {
        // Page navigation
        this.prevPageBtn.addEventListener('click', () => this.previousPage());
        this.nextPageBtn.addEventListener('click', () => this.nextPage());
        this.prevPageBtn3.addEventListener('click', () => this.previousPage());
        this.nextPageBtn3.addEventListener('click', () => this.nextPage());
        this.backToPage1.addEventListener('click', () => this.goToPage(1));

        // Page 1 - Image navigation
        this.prevImageBtn.addEventListener('click', () => this.previousImage());
        this.nextImageBtn.addEventListener('click', () => this.nextImage());
        
        // Gallery items
        this.galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => this.selectImage(index));
        });

        // Page 2 - Text editing
        this.textInput.addEventListener('input', () => this.updatePreviewText());
        this.fontFamily.addEventListener('change', () => this.updatePreviewText());
        this.fontWeight.addEventListener('change', () => this.updatePreviewText());
        this.fontSize.addEventListener('input', () => this.updatePreviewText());
        this.textColor.addEventListener('change', () => this.updatePreviewText());
        this.lineHeight.addEventListener('input', (e) => {
            this.lineHeightValue.textContent = e.target.value;
            this.updatePreviewText();
        });

        // Alignment buttons
        this.alignBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.alignBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.updatePreviewText();
            });
        });

        // Page 3 - Card editing
        this.addTextBtn.addEventListener('click', () => this.toggleTextEditing());
        this.addImageBtn.addEventListener('click', () => this.toggleImageEditing());
        
        this.cardTextInput.addEventListener('input', () => this.updateCardText());
        this.cardFontFamily.addEventListener('change', () => this.updateCardText());
        this.cardFontSize.addEventListener('input', (e) => {
            this.cardFontSizeValue.textContent = e.target.value + 'px';
            this.updateCardText();
        });
        this.cardTextColor.addEventListener('change', () => this.updateCardText());

        // Image upload
        this.imageUploadArea.addEventListener('click', () => this.imageFileInput.click());
        this.imageFileInput.addEventListener('change', (e) => this.handleImageUpload(e));

        // Action buttons
        this.saveBtn.addEventListener('click', () => this.saveImage());
        this.exportBtn.addEventListener('click', () => this.exportImage());
        this.saveCardBtn.addEventListener('click', () => this.saveCard());
        this.exportCardBtn.addEventListener('click', () => this.exportCard());
        
        // Canvas editing controls
        
        // Tool buttons
        this.toolBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.selectTool(e.target.dataset.tool));
        });
        
        // Filter buttons
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.applyFilter(e.target.dataset.filter));
        });
        
        // Action buttons
        this.resetChangesBtn.addEventListener('click', () => this.resetChanges());
        this.saveImageBtn.addEventListener('click', () => this.saveCurrentImage());
        
        // Text editing controls
        if (this.canvasTextInput) {
            this.canvasTextInput.addEventListener('input', (e) => this.updateTextContent(e.target.value));
        }
        if (this.canvasFontFamily) {
            this.canvasFontFamily.addEventListener('change', (e) => this.updateTextFontFamily(e.target.value));
        }
        if (this.canvasFontSize) {
            this.canvasFontSize.addEventListener('input', (e) => {
                this.canvasFontSizeValue.textContent = e.target.value + 'px';
                this.updateTextFontSize(parseInt(e.target.value));
            });
        }
        if (this.canvasTextColor) {
            this.canvasTextColor.addEventListener('change', (e) => this.updateTextColor(e.target.value));
        }
        if (this.addTextToCanvas) {
            this.addTextToCanvas.addEventListener('click', () => this.addTextToCanvasElement());
        }
        if (this.deleteSelectedText) {
            this.deleteSelectedText.addEventListener('click', () => this.deleteSelectedTextElement());
        }
        
        // Position buttons
        this.posBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.posBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.updateTextPosition(e.target.dataset.pos);
            });
        });
        
        // Style buttons
        this.styleBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.styleBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.updateTextStyle(e.target.dataset.style);
            });
        });
    }

    async handleFileUpload(event) {
        const files = Array.from(event.target.files);

        try {
            for (const file of files) {
                const imageData = await this.loadImageFile(file);
                this.images.push(imageData);
            }
            
            this.updateGallery();
            this.updateUI();
            
            if (this.images.length === 1) {
                this.loadImageToCanvas(0);
            }
            
            this.showToast('Images uploaded successfully!', 'success');
        } catch (error) {
            this.showToast('Error uploading images', 'error');
        }
    }

    loadImageFile(file) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                resolve({
                    file: file,
                    image: img,
                    originalImage: img,
                    brightness: 0,
                    contrast: 0,
                    saturation: 0,
                    rotation: 0,
                    flipped: { horizontal: false, vertical: false },
                    filter: 'none'
                });
            };
            img.onerror = reject;
            img.src = URL.createObjectURL(file);
        });
    }

    updateGallery() {
        this.imageGallery.innerHTML = '';
        
        this.images.forEach((imageData, index) => {
            const galleryItem = document.createElement('div');
            galleryItem.className = `gallery-item ${index === this.currentImageIndex ? 'active' : ''}`;
            
            const img = document.createElement('img');
            img.src = imageData.image.src;
            img.alt = `Image ${index + 1}`;
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-btn';
            removeBtn.innerHTML = '×';
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeImage(index);
            });
            
            galleryItem.appendChild(img);
            galleryItem.appendChild(removeBtn);
            galleryItem.addEventListener('click', () => this.selectImage(index));
            
            this.imageGallery.appendChild(galleryItem);
        });
    }

    selectImage(index) {
        if (index >= 0 && index < this.images.length) {
            this.currentImageIndex = index;
            this.loadImageToCanvas(index);
            this.updateGallery();
            this.updateUI();
        }
    }

    previousImage() {
        if (this.currentImageIndex > 0) {
            this.selectImage(this.currentImageIndex - 1);
        }
    }

    nextImage() {
        if (this.currentImageIndex < this.images.length - 1) {
            this.selectImage(this.currentImageIndex + 1);
        }
    }

    removeImage(index) {
        this.images.splice(index, 1);
        
        if (this.currentImageIndex >= this.images.length) {
            this.currentImageIndex = Math.max(0, this.images.length - 1);
        }
        
        this.updateGallery();
        this.updateUI();
        
        if (this.images.length > 0) {
            this.loadImageToCanvas(this.currentImageIndex);
        } else {
            this.clearCanvas();
        }
    }

    loadImageToCanvas(index) {
        if (index < 0 || index >= this.images.length) return;
        
        const imageData = this.images[index];
        this.drawImageToCanvas(imageData);
    }

    drawImageToCanvas(imageData) {
        const img = imageData.image;
        const canvas = this.canvas;
        const ctx = this.ctx;
        
        // Calculate dimensions to fit canvas while maintaining aspect ratio
        const maxWidth = 800;
        const maxHeight = 600;
        const aspectRatio = img.width / img.height;
        
        let width = maxWidth;
        let height = maxWidth / aspectRatio;
        
        if (height > maxHeight) {
            height = maxHeight;
            width = maxHeight * aspectRatio;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Apply transformations
        ctx.save();
        
        // Apply rotation
        if (imageData.rotation !== 0) {
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate((imageData.rotation * Math.PI) / 180);
            ctx.translate(-canvas.width / 2, -canvas.height / 2);
        }
        
        // Apply flip
        if (imageData.flipped.horizontal || imageData.flipped.vertical) {
            ctx.scale(
                imageData.flipped.horizontal ? -1 : 1,
                imageData.flipped.vertical ? -1 : 1
            );
            if (imageData.flipped.horizontal) {
                ctx.translate(-canvas.width, 0);
            }
            if (imageData.flipped.vertical) {
                ctx.translate(0, -canvas.height);
            }
        }
        
        // Apply filters
        this.applyImageFilters(ctx, imageData);
        
        // Draw image
        ctx.drawImage(img, 0, 0, width, height);
        
        ctx.restore();
    }

    applyImageFilters(ctx, imageData) {
        const brightness = imageData.brightness;
        const contrast = imageData.contrast;
        const saturation = imageData.saturation;
        const filter = imageData.filter;
        
        let filterString = '';
        
        if (brightness !== 0) {
            filterString += `brightness(${100 + brightness}%) `;
        }
        if (contrast !== 0) {
            filterString += `contrast(${100 + contrast}%) `;
        }
        if (saturation !== 0) {
            filterString += `saturate(${100 + saturation}%) `;
        }
        
        // Apply CSS filters
        switch (filter) {
            case 'vintage':
                filterString += 'sepia(0.8) contrast(1.2) brightness(1.1)';
                break;
            case 'blackwhite':
                filterString += 'grayscale(100%)';
                break;
            case 'sepia':
                filterString += 'sepia(100%)';
                break;
            case 'blur':
                filterString += 'blur(2px)';
                break;
        }
        
        if (filterString) {
            ctx.filter = filterString;
        }
    }

    selectTool(tool) {
        this.currentTool = tool;
        
        // Update tool buttons
        this.toolBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === tool);
        });
        
        // Show/hide relevant controls
        this.hideAllControls();
        
        switch (tool) {
            case 'brightness':
                this.brightnessControl.style.display = 'block';
                break;
            case 'contrast':
                this.contrastControl.style.display = 'block';
                break;
            case 'saturation':
                this.saturationControl.style.display = 'block';
                break;
            case 'crop':
                this.cropControl.style.display = 'block';
                break;
            case 'rotate':
                this.rotateControl.style.display = 'block';
                break;
            case 'flip':
                this.flipControl.style.display = 'block';
                break;
        }
    }

    hideAllControls() {
        const controls = [
            this.brightnessControl,
            this.contrastControl,
            this.saturationControl,
            this.cropControl,
            this.rotateControl,
            this.flipControl
        ];
        
        controls.forEach(control => {
            control.style.display = 'none';
        });
    }

    applyFilter(filter) {
        this.currentFilter = filter;
        
        // Update filter buttons
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        if (this.images.length > 0) {
            this.images[this.currentImageIndex].filter = filter;
            this.drawImageToCanvas(this.images[this.currentImageIndex]);
        }
    }

    updateBrightness(value) {
        this.brightnessValue.textContent = value;
        
        if (this.images.length > 0) {
            this.images[this.currentImageIndex].brightness = parseInt(value);
            this.drawImageToCanvas(this.images[this.currentImageIndex]);
        }
    }

    updateContrast(value) {
        this.contrastValue.textContent = value;
        
        if (this.images.length > 0) {
            this.images[this.currentImageIndex].contrast = parseInt(value);
            this.drawImageToCanvas(this.images[this.currentImageIndex]);
        }
    }

    updateSaturation(value) {
        this.saturationValue.textContent = value;
        
        if (this.images.length > 0) {
            this.images[this.currentImageIndex].saturation = parseInt(value);
            this.drawImageToCanvas(this.images[this.currentImageIndex]);
        }
    }

    rotateImage(degrees) {
        if (this.images.length > 0) {
            this.images[this.currentImageIndex].rotation += degrees;
            this.drawImageToCanvas(this.images[this.currentImageIndex]);
        }
    }

    flipImage(direction) {
        if (this.images.length > 0) {
            const imageData = this.images[this.currentImageIndex];
            if (direction === 'horizontal') {
                imageData.flipped.horizontal = !imageData.flipped.horizontal;
            } else {
                imageData.flipped.vertical = !imageData.flipped.vertical;
            }
            this.drawImageToCanvas(imageData);
        }
    }

    applyCrop() {
        // Crop functionality would be implemented here
        this.showToast('Crop applied!', 'success');
    }

    cancelCrop() {
        // Cancel crop functionality
        this.showToast('Crop cancelled', 'success');
    }

    saveImage() {
        if (this.images.length === 0) {
            this.showToast('No image to save', 'error');
            return;
        }
        
        const link = document.createElement('a');
        link.download = `edited-image-${Date.now()}.png`;
        link.href = this.canvas.toDataURL();
        link.click();
        
        this.showToast('Image saved!', 'success');
    }

    exportImage() {
        if (this.images.length === 0) {
            this.showToast('No image to export', 'error');
            return;
        }
        
        const link = document.createElement('a');
        link.download = `exported-image-${Date.now()}.png`;
        link.href = this.canvas.toDataURL('image/png', 1.0);
        link.click();
        
        this.showToast('Image exported!', 'success');
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }


    updateUI() {
        // Update page indicator
        if (this.currentPageSpan) this.currentPageSpan.textContent = this.currentPage;
        if (this.totalPagesSpan) this.totalPagesSpan.textContent = 3;
        
        // Update image navigation buttons
        if (this.prevImageBtn) this.prevImageBtn.style.display = this.currentPage === 1 ? 'flex' : 'none';
        if (this.nextImageBtn) this.nextImageBtn.style.display = this.currentPage === 1 ? 'flex' : 'none';
        
        // Update page navigation buttons
        if (this.prevPageBtn) this.prevPageBtn.style.display = this.currentPage > 1 ? 'flex' : 'none';
        if (this.nextPageBtn) this.nextPageBtn.style.display = this.currentPage < 3 ? 'flex' : 'none';
        if (this.prevPageBtn3) this.prevPageBtn3.style.display = this.currentPage > 1 ? 'flex' : 'none';
        if (this.nextPageBtn3) this.nextPageBtn3.style.display = this.currentPage < 3 ? 'flex' : 'none';
        
        // Update image navigation state
        if (this.currentPage === 1) {
            if (this.prevImageBtn) this.prevImageBtn.disabled = this.currentImageIndex === 0;
            if (this.nextImageBtn) this.nextImageBtn.disabled = this.currentImageIndex >= this.images.length - 1;
        }
    }

    handleCanvasMouseDown(e) {
        // Handle canvas interactions based on current tool
        if (this.currentTool === 'crop') {
            // Implement crop selection
        }
    }

    handleCanvasMouseMove(e) {
        // Handle mouse move events
    }

    handleCanvasMouseUp(e) {
        // Handle mouse up events
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        this.toastContainer.appendChild(toast);
        
        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Hide toast after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // Page Navigation Methods
    goToPage(pageNumber) {
        this.currentPage = pageNumber;
        this.pages.forEach((page, index) => {
            page.classList.toggle('active', index + 1 === pageNumber);
        });
        this.updateUI();
    }

    nextPage() {
        if (this.currentPage < 3) {
            this.goToPage(this.currentPage + 1);
        }
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.goToPage(this.currentPage - 1);
        }
    }

    // Page 1 Methods
    selectImage(index) {
        this.currentImageIndex = index;
        this.updateGallery();
        this.updateUI();
        
        // Small delay to ensure proper canvas redraw
        setTimeout(() => {
            this.drawImageToCanvas();
        }, 10);
    }

    previousImage() {
        if (this.currentImageIndex > 0) {
            this.selectImage(this.currentImageIndex - 1);
        }
    }

    nextImage() {
        if (this.currentImageIndex < this.images.length - 1) {
            this.selectImage(this.currentImageIndex + 1);
        }
    }

    updateGallery() {
        this.galleryItems.forEach((item, index) => {
            item.classList.toggle('active', index === this.currentImageIndex);
        });
    }

    drawImageToCanvas() {
        if (this.images.length === 0) {
            // Draw empty canvas with background
            this.drawEmptyCanvas();
            return;
        }
        
        const imageData = this.images[this.currentImageIndex];
        const canvas = this.displayCanvas;
        const ctx = this.displayCtx;
        
        if (!canvas || !ctx) {
            console.error('Canvas or context not available');
            return;
        }
        
        // Get current display size from CSS
        const computedStyle = window.getComputedStyle(canvas);
        const displayWidth = parseInt(computedStyle.width);
        const displayHeight = parseInt(computedStyle.height);
        
        // Ensure minimum dimensions
        const minWidth = 200;
        const minHeight = 300;
        const finalWidth = Math.max(displayWidth, minWidth);
        const finalHeight = Math.max(displayHeight, minHeight);
        
        // Set canvas internal dimensions to match display size
        canvas.width = finalWidth;
        canvas.height = finalHeight;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Apply filter if selected
        if (this.currentFilter && this.currentFilter !== 'none') {
            ctx.save();
            this.applyCanvasFilter(ctx, this.currentFilter);
        }
        
        // Draw image with proper scaling to fit canvas
        ctx.drawImage(imageData.image, 0, 0, canvas.width, canvas.height);
        
        // Restore context if filter was applied
        if (this.currentFilter && this.currentFilter !== 'none') {
            ctx.restore();
        }
        
        // Draw text on canvas
        this.drawTextOnCanvas(ctx, canvas.width, canvas.height);
        
        // Update image info
        if (this.imageTitle) this.imageTitle.textContent = imageData.title;
        if (this.imageDescription) this.imageDescription.textContent = imageData.description;
    }

    drawEmptyCanvas() {
        const canvas = this.displayCanvas;
        const ctx = this.displayCtx;
        
        if (!canvas || !ctx) {
            console.error('Canvas or context not available');
            return;
        }
        
        // Get current display size from CSS
        const computedStyle = window.getComputedStyle(canvas);
        const displayWidth = parseInt(computedStyle.width);
        const displayHeight = parseInt(computedStyle.height);
        
        // Ensure minimum dimensions
        const minWidth = 200;
        const minHeight = 300;
        const finalWidth = Math.max(displayWidth, minWidth);
        const finalHeight = Math.max(displayHeight, minHeight);
        
        console.log('Drawing empty canvas with dimensions:', finalWidth, 'x', finalHeight);
        
        // Set canvas internal dimensions to match display size
        canvas.width = finalWidth;
        canvas.height = finalHeight;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw background
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw border
        ctx.strokeStyle = '#e9ecef';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
        
        // Draw placeholder text with responsive font size
        const fontSize = Math.min(16, canvas.width / 25);
        ctx.fillStyle = '#6c757d';
        ctx.font = `${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const text = 'Canvas Ready - Upload an image or use sample images';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);
        
        // Draw text on canvas if there's text content
        this.drawTextOnCanvas(ctx, canvas.width, canvas.height);
    }

    loadSampleImages() {
        const sampleImages = [
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjkwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGYyNDY0Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJQYWNpZmljbyIgZm9udC1zaXplPSI0OCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5CbGVzc2luZyAxPC90ZXh0Pgo8L3N2Zz4=',
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjkwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjNjM2NmYxIi8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJQYWNpZmljbyIgZm9udC1zaXplPSI0OCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5CbGVzc2luZyAyPC90ZXh0Pgo8L3N2Zz4=',
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjkwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMTA5ODgxIi8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJQYWNpZmljbyIgZm9udC1zaXplPSI0OCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5CbGVzc2luZyAzPC90ZXh0Pgo8L3N2Zz4='
        ];
        
        const blessingTexts = [
            "We invite you and your family's gracious presence and blessing",
            "May your home be filled with joy, peace, and prosperity always",
            "Wishing you endless happiness and success in all your endeavors"
        ];
        
        this.images = [];
        sampleImages.forEach((src, index) => {
            const img = new Image();
            img.onload = () => {
                this.images.push({
                    image: img,
                    title: `Blessing ${index + 1}`,
                    description: blessingTexts[index]
                });
                
                if (index === 0) {
                    this.drawImageToCanvas();
                }
            };
            img.src = src;
        });
    }

    // Page 2 Methods
    updatePreviewText() {
        const text = this.textInput.value;
        const fontFamily = this.fontFamily.value;
        const fontWeight = this.fontWeight.value;
        const fontSize = this.fontSize.value;
        const color = this.textColor.value;
        const lineHeight = this.lineHeight.value;
        const alignment = document.querySelector('.align-btn.active').dataset.align;
        
        this.previewText.textContent = text;
        this.previewText.style.fontFamily = fontFamily;
        this.previewText.style.fontWeight = fontWeight;
        this.previewText.style.fontSize = fontSize + 'px';
        this.previewText.style.color = color;
        this.previewText.style.lineHeight = lineHeight;
        this.previewText.style.textAlign = alignment;
    }

    // Page 3 Methods
    toggleTextEditing() {
        this.textEditingSection.style.display = this.textEditingSection.style.display === 'none' ? 'block' : 'none';
        this.imageEditingSection.style.display = 'none';
    }

    toggleImageEditing() {
        this.imageEditingSection.style.display = this.imageEditingSection.style.display === 'none' ? 'block' : 'none';
        this.textEditingSection.style.display = 'none';
    }

    updateCardText() {
        const text = this.cardTextInput.value;
        const fontFamily = this.cardFontFamily.value;
        const fontSize = this.cardFontSize.value;
        const color = this.cardTextColor.value;
        
        this.cardMainText.textContent = text;
        this.cardMainText.style.fontFamily = fontFamily;
        this.cardMainText.style.fontSize = fontSize + 'px';
        this.cardMainText.style.color = color;
    }

    handleImageUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    // Add image to card (simplified for demo)
                    this.showToast('Image uploaded successfully!', 'success');
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }

    saveCard() {
        // Create a canvas to capture the card
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 350;
        canvas.height = 500;
        
        // Draw card background
        const gradient = ctx.createLinearGradient(0, 0, 0, 500);
        gradient.addColorStop(0, '#fef3c7');
        gradient.addColorStop(1, '#fde68a');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 350, 500);
        
        // Draw border
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 3;
        ctx.strokeRect(1.5, 1.5, 347, 497);
        
        // Draw text
        ctx.fillStyle = this.cardTextColor.value;
        ctx.font = `${this.cardFontSize.value}px ${this.cardFontFamily.value}`;
        ctx.textAlign = 'center';
        ctx.fillText(this.cardTextInput.value, 175, 250);
        
        // Download
        const link = document.createElement('a');
        link.download = 'invitation-card.png';
        link.href = canvas.toDataURL();
        link.click();
        
        this.showToast('Card saved!', 'success');
    }

    exportCard() {
        this.saveCard();
    }

    // Canvas Editing Methods
    selectTool(tool) {
        this.currentTool = tool;
        
        // Update tool buttons
        this.toolBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === tool);
        });
        
        // Show/hide text editing section
        if (this.textEditingSection) {
            this.textEditingSection.style.display = tool === 'text' ? 'block' : 'none';
        }
        
        // Update canvas cursor based on tool
        if (this.displayCanvas) {
            switch (tool) {
                case 'select':
                    this.displayCanvas.style.cursor = 'default';
                    break;
                case 'text':
                    this.displayCanvas.style.cursor = 'text';
                    break;
                default:
                    this.displayCanvas.style.cursor = 'default';
            }
        }
        
        this.showToast(`Selected tool: ${tool}`, 'success');
    }

    applyFilter(filter) {
        this.currentFilter = filter;
        
        // Update filter buttons
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        // Apply filter to canvas
        this.drawImageToCanvas();
        this.showToast(`Applied filter: ${filter}`, 'success');
    }

    applyCanvasFilter(ctx, filter) {
        switch (filter) {
            case 'vintage':
                ctx.filter = 'sepia(0.8) contrast(1.2) brightness(1.1) saturate(1.3)';
                break;
            case 'blackwhite':
                ctx.filter = 'grayscale(100%)';
                break;
            case 'sepia':
                ctx.filter = 'sepia(100%)';
                break;
            case 'blur':
                ctx.filter = 'blur(2px)';
                break;
            case 'none':
            default:
                ctx.filter = 'none';
                break;
        }
    }



    resetChanges() {
        // Reset filter
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === 'none');
        });
        this.currentFilter = 'none';
        
        // Reset tool
        this.toolBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === 'select');
        });
        this.currentTool = 'select';
        
        // Hide text editing section
        if (this.textEditingSection) {
            this.textEditingSection.style.display = 'none';
        }
        
        // Reset text selection
        this.selectedText = null;
        this.textElements.forEach(text => text.selected = false);
        
        // Hide delete button
        if (this.deleteSelectedText) {
            this.deleteSelectedText.style.display = 'none';
        }
        
        // Reset canvas cursor
        if (this.displayCanvas) {
            this.displayCanvas.style.cursor = 'default';
        }
        
        // Reset text properties to default
        this.textProperties = {
            content: "We invite you and your family's gracious presence and blessing",
            fontFamily: 'Arial',
            fontSize: 24,
            color: '#8B4513',
            position: 'center',
            style: 'normal'
        };
        
        // Clear text elements array
        this.textElements = [];
        
        // Redraw canvas
        this.drawImageToCanvas();
        this.showToast('All changes reset!', 'success');
    }

    saveCurrentImage() {
        if (this.images.length === 0) return;
        
        const canvas = this.displayCanvas;
        const link = document.createElement('a');
        link.download = `blessing-${this.currentImageIndex + 1}-edited.png`;
        link.href = canvas.toDataURL();
        link.click();
        
        this.showToast('Image saved!', 'success');
    }

    setupResizeListener() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (this.currentPage === 1 && this.images.length > 0) {
                    this.drawImageToCanvas();
                }
            }, 100);
        });
    }

    setupCanvasEvents() {
        if (this.displayCanvas) {
            this.displayCanvas.addEventListener('click', (e) => this.handleCanvasClick(e));
            this.displayCanvas.addEventListener('mousemove', (e) => this.handleCanvasMouseMove(e));
        }
    }

    handleCanvasClick(e) {
        if (this.currentTool === 'select') {
            const rect = this.displayCanvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Check if clicking on existing text elements
            const clickedText = this.checkTextClick(x, y);
            if (clickedText) {
                this.showToast(`Text selected: "${clickedText.content}"`, 'info');
            } else {
                // Check if clicking on default text (when no text elements exist)
                const defaultTextClicked = this.checkDefaultTextClick(x, y);
                if (defaultTextClicked) {
                    this.showToast(`Text selected: "${this.textProperties.content}"`, 'info');
                } else {
                    this.showToast(`Selected at position: ${Math.round(x)}, ${Math.round(y)}`, 'info');
                }
            }
        } else if (this.currentTool === 'text') {
            // Add text at click position
            this.addTextAtPosition(e);
        }
    }

    handleCanvasMouseMove(e) {
        if (this.currentTool === 'select') {
            this.displayCanvas.style.cursor = 'crosshair';
        }
    }

    addTextAtPosition(e) {
        const rect = this.displayCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Create new text element
        const textElement = {
            id: Date.now(),
            content: this.textProperties.content,
            fontFamily: this.textProperties.fontFamily,
            fontSize: this.textProperties.fontSize,
            color: this.textProperties.color,
            style: this.textProperties.style,
            x: x,
            y: y,
            selected: false
        };
        
        this.textElements.push(textElement);
        this.selectedText = textElement;
        
        this.drawImageToCanvas();
        this.showToast('Text added at clicked position', 'success');
    }

    checkTextClick(x, y) {
        const tolerance = 20; // Click tolerance in pixels
        
        for (let i = this.textElements.length - 1; i >= 0; i--) {
            const text = this.textElements[i];
            const textWidth = this.measureTextWidth(text.content, text.fontSize, text.fontFamily);
            const textHeight = text.fontSize;
            
            // Check if click is within text bounds
            if (x >= text.x - textWidth/2 - tolerance && 
                x <= text.x + textWidth/2 + tolerance &&
                y >= text.y - textHeight/2 - tolerance && 
                y <= text.y + textHeight/2 + tolerance) {
                return text;
            }
        }
        return null;
    }

    checkDefaultTextClick(x, y) {
        // Only check default text if no text elements exist
        if (this.textElements.length > 0 || !this.textProperties.content) {
            return false;
        }

        const canvas = this.displayCanvas;
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const tolerance = 20;
        
        // Calculate default text position
        let textX, textY;
        const padding = 20;
        
        switch (this.textProperties.position) {
            case 'top-left':
                textX = padding;
                textY = padding + this.textProperties.fontSize / 2;
                break;
            case 'top-right':
                textX = canvasWidth - padding;
                textY = padding + this.textProperties.fontSize / 2;
                break;
            case 'bottom-left':
                textX = padding;
                textY = canvasHeight - padding - this.textProperties.fontSize / 2;
                break;
            case 'bottom-right':
                textX = canvasWidth - padding;
                textY = canvasHeight - padding - this.textProperties.fontSize / 2;
                break;
            case 'center':
            default:
                textX = canvasWidth / 2;
                textY = canvasHeight / 2;
                break;
        }
        
        const textWidth = this.measureTextWidth(this.textProperties.content, this.textProperties.fontSize, this.textProperties.fontFamily);
        const textHeight = this.textProperties.fontSize;
        
        // Check if click is within default text bounds
        return (x >= textX - textWidth/2 - tolerance && 
                x <= textX + textWidth/2 + tolerance &&
                y >= textY - textHeight/2 - tolerance && 
                y <= textY + textHeight/2 + tolerance);
    }



    updateTextControls(textElement) {
        if (this.canvasTextInput) {
            this.canvasTextInput.value = textElement.content;
        }
        if (this.canvasFontFamily) {
            this.canvasFontFamily.value = textElement.fontFamily;
        }
        if (this.canvasFontSize) {
            this.canvasFontSize.value = textElement.fontSize;
            this.canvasFontSizeValue.textContent = textElement.fontSize + 'px';
        }
        if (this.canvasTextColor) {
            this.canvasTextColor.value = textElement.color;
        }
    }

    measureTextWidth(text, fontSize, fontFamily) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.font = `${fontSize}px ${fontFamily}`;
        return ctx.measureText(text).width;
    }

    // Text Editing Methods
    drawTextOnCanvas(ctx, canvasWidth, canvasHeight) {
        // Draw default text
        if (this.textProperties.content) {
            this.drawDefaultText(ctx, canvasWidth, canvasHeight);
        }
    }


    drawDefaultText(ctx, canvasWidth, canvasHeight) {
        // Set text properties
        ctx.font = `${this.textProperties.style} ${this.textProperties.fontSize}px ${this.textProperties.fontFamily}`;
        ctx.fillStyle = this.textProperties.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Calculate text position based on selected position
        let x, y;
        const padding = 20;
        
        switch (this.textProperties.position) {
            case 'top-left':
                x = padding;
                y = padding + this.textProperties.fontSize / 2;
                ctx.textAlign = 'left';
                break;
            case 'top-right':
                x = canvasWidth - padding;
                y = padding + this.textProperties.fontSize / 2;
                ctx.textAlign = 'right';
                break;
            case 'bottom-left':
                x = padding;
                y = canvasHeight - padding - this.textProperties.fontSize / 2;
                ctx.textAlign = 'left';
                break;
            case 'bottom-right':
                x = canvasWidth - padding;
                y = canvasHeight - padding - this.textProperties.fontSize / 2;
                ctx.textAlign = 'right';
                break;
            case 'custom':
                x = this.textProperties.customX || canvasWidth / 2;
                y = this.textProperties.customY || canvasHeight / 2;
                ctx.textAlign = 'center';
                break;
            case 'center':
            default:
                x = canvasWidth / 2;
                y = canvasHeight / 2;
                ctx.textAlign = 'center';
                break;
        }
        
        // Draw text with word wrapping
        this.drawWrappedText(ctx, this.textProperties.content, x, y, canvasWidth - 40);
    }

    drawWrappedText(ctx, text, x, y, maxWidth) {
        const words = text.split(' ');
        const lines = [];
        let currentLine = words[0];
        
        for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const width = ctx.measureText(currentLine + ' ' + word).width;
            if (width < maxWidth) {
                currentLine += ' ' + word;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        }
        lines.push(currentLine);
        
        // Draw each line
        const lineHeight = this.textProperties.fontSize * 1.2;
        const startY = y - (lines.length - 1) * lineHeight / 2;
        
        lines.forEach((line, index) => {
            ctx.fillText(line, x, startY + index * lineHeight);
        });
    }

    updateTextContent(content) {
        if (this.selectedText) {
            this.selectedText.content = content;
        } else {
            this.textProperties.content = content;
        }
        this.drawImageToCanvas();
    }

    updateTextFontFamily(fontFamily) {
        if (this.selectedText) {
            this.selectedText.fontFamily = fontFamily;
        } else {
            this.textProperties.fontFamily = fontFamily;
        }
        this.drawImageToCanvas();
    }

    updateTextFontSize(fontSize) {
        if (this.selectedText) {
            this.selectedText.fontSize = fontSize;
        } else {
            this.textProperties.fontSize = fontSize;
        }
        this.drawImageToCanvas();
    }

    updateTextColor(color) {
        if (this.selectedText) {
            this.selectedText.color = color;
        } else {
            this.textProperties.color = color;
        }
        this.drawImageToCanvas();
    }

    updateTextPosition(position) {
        if (this.selectedText) {
            // Update position for selected text
            const canvas = this.displayCanvas;
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const padding = 20;
            
            switch (position) {
                case 'top-left':
                    this.selectedText.x = padding;
                    this.selectedText.y = padding + this.selectedText.fontSize / 2;
                    break;
                case 'top-right':
                    this.selectedText.x = canvasWidth - padding;
                    this.selectedText.y = padding + this.selectedText.fontSize / 2;
                    break;
                case 'bottom-left':
                    this.selectedText.x = padding;
                    this.selectedText.y = canvasHeight - padding - this.selectedText.fontSize / 2;
                    break;
                case 'bottom-right':
                    this.selectedText.x = canvasWidth - padding;
                    this.selectedText.y = canvasHeight - padding - this.selectedText.fontSize / 2;
                    break;
                case 'center':
                    this.selectedText.x = canvasWidth / 2;
                    this.selectedText.y = canvasHeight / 2;
                    break;
            }
        } else {
            this.textProperties.position = position;
        }
        this.drawImageToCanvas();
    }

    updateTextStyle(style) {
        if (this.selectedText) {
            this.selectedText.style = style;
        } else {
            this.textProperties.style = style;
        }
        this.drawImageToCanvas();
    }

    addTextToCanvasElement() {
        this.drawImageToCanvas();
        this.showToast('Text added to canvas!', 'success');
    }
}

// Initialize the image editor when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ImageEditor();
});
