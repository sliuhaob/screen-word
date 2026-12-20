using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using Windows.Foundation;
using Windows.Graphics.Imaging;
using Windows.Media.Ocr;
using Windows.Storage.Streams;

// One request at a time. Input is a pair of little-endian dimensions and
// exactly width * height Gray8 pixels. The helper never captures the desktop.
internal static class CaptionOcr
{
    private static void ReadFrames(OcrEngine engine, BinaryReader reader)
    {
        var serializer = new JavaScriptSerializer();
        Console.OutputEncoding = new UTF8Encoding(false);
        Console.WriteLine("READY");
        while (true)
        {
            int width = reader.ReadInt32();
            int height = reader.ReadInt32();
            if (width < 1 || width > 1536 || height < 1 || height > 960) return;
            byte[] pixels = reader.ReadBytes(width * height);
            if (pixels.Length != width * height) return;
            using (var writer = new DataWriter())
            {
                writer.WriteBytes(pixels);
                using (var bitmap = SoftwareBitmap.CreateCopyFromBuffer(writer.DetachBuffer(),
                    BitmapPixelFormat.Gray8, width, height, BitmapAlphaMode.Ignore))
                {
                    var operation = engine.RecognizeAsync(bitmap);
                    while (operation.Status == AsyncStatus.Started) Thread.Sleep(4);
                    var result = operation.GetResults();
                    var lines = result.Lines.Select(line => line.Words.Select(word => new {
                        text = word.Text,
                        x = word.BoundingRect.X, y = word.BoundingRect.Y,
                        width = word.BoundingRect.Width, height = word.BoundingRect.Height
                    }).ToArray()).ToArray();
                    Console.WriteLine(serializer.Serialize(lines));
                }
            }
        }
    }

    private static int Main()
    {
        try
        {
            var language = OcrEngine.AvailableRecognizerLanguages
                .FirstOrDefault(lang => lang.LanguageTag.StartsWith("en-", StringComparison.OrdinalIgnoreCase)
                    || lang.LanguageTag == "en");
            if (language == null) return 2;
            var engine = OcrEngine.TryCreateFromLanguage(language);
            if (engine == null) return 2;
            using (var input = new BinaryReader(Console.OpenStandardInput()))
                ReadFrames(engine, input);
            return 0;
        }
        catch (EndOfStreamException) { return 0; }
        catch (Exception) { return 1; } // Parent continues with the bundled OCR.
    }
}
