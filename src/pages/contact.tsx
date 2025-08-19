import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

import Layout from '@/components/Layout';
import Container from '@/components/Container';
import FormRow from '@/components/FormRow';
import FormLabel from '@/components/FormLabel';
import InputText from '@/components/InputText';
import Button from '@/components/Button';

function Contact() {
  const [preview, setPreview] = useState<string | ArrayBuffer | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: Array<File>) => {
    const file = new FileReader();

    file.onload = function () {
      setPreview(file.result);
    };

    file.readAsDataURL(acceptedFiles[0]);
  }, []);

  const { acceptedFiles, getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
  });

  /**
   * handleOnSubmit
   */
  async function handleOnSubmit(e: React.SyntheticEvent) {
    e.preventDefault();

    if (typeof acceptedFiles[0] === 'undefined') return;

    setUploading(true);

    const formData = new FormData();
    formData.append('file', acceptedFiles[0]);
    formData.append('upload_preset', 'my_uploads'); // لازم يبقى نفس اسم الـ preset اللي عملته في Cloudinary

    try {
      const response = await fetch('https://api.cloudinary.com/v1_1/dxmdyuc3n/image/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      console.log('results', data);

      if (data.secure_url) {
        setUploadedUrl(data.secure_url);
      } else {
        alert('Upload failed, check console for details.');
      }
    } catch (err) {
      console.error(err);
      alert('Error uploading file');
    } finally {
      setUploading(false);
    }
  }

  return (
    <Layout>
      <Container>
        <h1 className="text-6xl font-black text-center text-slate-900 mb-20">
          Contact Us
        </h1>

        <form
          className="max-w-md border border-gray-200 rounded p-6 mx-auto"
          onSubmit={handleOnSubmit}
        >
          <FormRow className="mb-5">
            <FormLabel htmlFor="name">Name</FormLabel>
            <InputText id="name" name="name" type="text" />
          </FormRow>

          <FormRow className="mb-5">
            <FormLabel htmlFor="email">Email</FormLabel>
            <InputText id="email" name="email" type="email" />
          </FormRow>

          <FormRow className="mb-5">
            <FormLabel htmlFor="message">Message</FormLabel>
            <InputText id="message" name="message" type="text" />
          </FormRow>

          <FormRow className="mb-5">
            <FormLabel htmlFor="image">Image</FormLabel>
            <div
              {...getRootProps()}
              className="border border-dashed border-gray-400 p-4 text-center cursor-pointer"
            >
              <input {...getInputProps()} />
              {isDragActive ? (
                <p>Drop the files here ...</p>
              ) : (
                <p>Drag 'n' drop an image here, or click to select</p>
              )}
            </div>
          </FormRow>

          {preview && (
            <p className="mb-5">
              <img src={preview as string} alt="Upload preview" className="max-h-60 mx-auto" />
            </p>
          )}

          <Button disabled={uploading}>{uploading ? 'Uploading...' : 'Submit'}</Button>
        </form>

        {uploadedUrl && (
          <div className="mt-6 text-center">
            <p className="font-bold">Uploaded Image:</p>
            <img src={uploadedUrl} alt="Uploaded" className="max-h-60 mx-auto mt-2" />
          </div>
        )}
      </Container>
    </Layout>
  );
}

export default Contact;
