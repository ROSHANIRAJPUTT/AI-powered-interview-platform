export class VideoRecorder {
  constructor(webcamRef) {
    this.webcamRef = webcamRef;
    this.mediaRecorder = null;
    this.videoChunks = [];
    this.isRecording = false;
    this.stream = null;
  }

  async startRecording() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      this.mediaRecorder = new MediaRecorder(this.stream);
      this.videoChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.videoChunks.push(event.data);
        }
      };

      this.mediaRecorder.start();
      this.isRecording = true;
      return true;
    } catch (error) {
      console.error('Error starting video recording:', error);
      throw error;
    }
  }

  async stopRecording() {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder || !this.isRecording) {
        reject(new Error('Recording not started'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        const videoBlob = new Blob(this.videoChunks, { type: 'video/webm' });
        this.isRecording = false;
        
        // Stop all tracks
        if (this.stream) {
          this.stream.getTracks().forEach(track => track.stop());
        }
        
        resolve(videoBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  captureFrame() {
    if (this.webcamRef && this.webcamRef.current) {
      const imageSrc = this.webcamRef.current.getScreenshot();
      return imageSrc;
    }
    return null;
  }

  async getVideoAsBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result.split(',')[1];
        resolve(base64data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
