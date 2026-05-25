#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;
using System.IO;
using System.Linq;
using NUnit.Framework;
using UnityEditor.Presets;

namespace Editor
{
    public class ToolIconGenerator : EditorWindow
    {
        private const string TOOLS_PATH = "Assets/Resources/Items/Tools";
        private const string ICONS_PATH = "Assets/Resources/Items/Icons";
        private const string PRESET_PATH = "Assets/RaynboGames/Presets/GeneratedIconImporter.preset";

        [MenuItem("Industrio/Generate Tool Icons")]
        public static void GenerateToolIcons()
        {
            
            var toolsPath = Path.Combine(Application.dataPath, TOOLS_PATH.Replace("Assets/", ""));
            var itemFiles = Directory.GetFiles(toolsPath, "*.prefab");
            if (itemFiles.Length == 0)
            {
                Debug.LogWarning($"No tools found in {toolsPath}");
                return;
            }

            string[] names = {};

            foreach (string fileName in itemFiles) {
                string assetPath = "Assets" + fileName.Replace(Application.dataPath, "").Replace('\\', '/');
                Object asset = AssetDatabase.LoadAssetAtPath<Object>(assetPath);
                names = names.Append(asset.name.Replace(" ", "").Replace("Tool", "")).ToArray();
                if (asset != null)
                {
                    EditorApplication.delayCall += () =>
                    {
                        GenerateToolIcon(asset);
                    };
                }
            }
            
            Debug.Log($"Saved {itemFiles.Length} item icons in {TOOLS_PATH} including:\n{string.Join("\n", names)}");
        }

        private static void ApplyImportPreset(string assetPath)
        {
            AssetImporter importer = AssetImporter.GetAtPath(assetPath);
            if (importer == null) return;

            Preset preset = AssetDatabase.LoadAssetAtPath<Preset>(PRESET_PATH);

            if (preset == null)
            {
                Debug.LogError("Preset not found!");
                return;
            }

            preset.ApplyTo(importer);
            importer.SaveAndReimport();
        }


        private static void GenerateToolIcon(Object asset)
        {
            string safeName = asset.name.Replace(" ", "").Replace("Tool", "");
            Texture2D preview = AssetPreview.GetAssetPreview(asset);

            if (preview == null)
            {
                EditorApplication.delayCall += () => GenerateToolIcon(asset);
                return;
            }

            Texture2D clean = RemoveGrayBackground(preview);

            string outputPath = Path.Combine(ICONS_PATH, safeName + "Icon.png");

            File.WriteAllBytes(outputPath, clean.EncodeToPNG());
            AssetDatabase.ImportAsset(outputPath);

            ApplyImportPreset(outputPath);
        }

        private static Texture2D RemoveGrayBackground(Texture2D source)
        {
            Texture2D tex = new Texture2D(
                source.width,
                source.height,
                TextureFormat.RGBA32,
                false
            );

            Color[] pixels = source.GetPixels();
            Color bg = pixels[0]; // top-left pixel = background

            for (int i = 0; i < pixels.Length; i++)
            {
                if (IsSimilar(pixels[i], bg))
                    pixels[i].a = 0f;
            }

            tex.SetPixels(pixels);
            tex.Apply();
            return tex;
        }

        private static bool IsSimilar(Color a, Color b, float tolerance = 0.001f)
        {
            return Mathf.Abs(a.r - b.r) < tolerance &&
                Mathf.Abs(a.g - b.g) < tolerance &&
                Mathf.Abs(a.b - b.b) < tolerance;
        }
    }
}
#endif