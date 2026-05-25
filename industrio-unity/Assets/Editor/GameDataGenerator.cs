#if UNITY_EDITOR
#nullable enable
using System;
using UnityEngine;
using UnityEditor;
using System.IO;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System.Text.RegularExpressions;
using RSG.Promises;
using UnityEngine.Networking;

namespace Editor
{   
    [System.Serializable]
    public class DiscordPayload 
    {
        public string content;
    }
    
    public class GameDataGenerator : EditorWindow
    {
        private const string CONFIG_TEMPLATE_PATH = "Assets/Code/Data/Templates/Config.json";
        private const string UPDATE_DATA_TEMPLATE_PATH = "Assets/Code/Data/Templates/UpdateData.json";
        private const string RAW_CHANGELOG_TEMPLATE_PATH = "Assets/Code/Data/Templates/Changelog.json";
        private const string CHANGELOG_TEMPLATE_PATH = "Assets/Code/Data/Templates/Changelog.txt";
        private const string CHANGES_TEMPLATE_PATH = "Assets/Code/Data/Templates/Changes.txt";
        private const string ITEM_TEMPLATE_PATH = "Assets/Code/Data/Templates/Item.txt";
        private const string ITEMS_TEMPLATE_PATH = "Assets/Code/Data/Templates/Items.txt";
        private const string BLOCK_TEMPLATE_PATH = "Assets/Code/Data/Templates/Block.txt";
        private const string BLOCKS_TEMPLATE_PATH = "Assets/Code/Data/Templates/Blocks.txt";
        private const string RECIPE_LIST_TEMPLATE_PATH = "Assets/Code/Data/Templates/RecipeList.txt";
        private const string RECIPE_LISTS_TEMPLATE_PATH = "Assets/Code/Data/Templates/RecipeLists.txt";
        private const string MISC_DATA_TEMPLATE_PATH = "Assets/Code/Data/Templates/MiscData.txt";
        private const string GAME_INFO_TEMPLATE_PATH = "Assets/Code/Data/Templates/GameInfo.txt";
        private const string UPDATE_INFO_TEMPLATE_PATH = "Assets/Code/Data/Templates/info.txt";
        private const string TOOL_TYPE_TEMPLATE_PATH = "Assets/Code/Data/Templates/ToolType.txt";
        private const string TOOL_TYPES_TEMPLATE_PATH = "Assets/Code/Data/Templates/ToolTypes.txt";
        private const string ITEM_TAG_TEMPLATE_PATH = "Assets/Code/Data/Templates/ItemTag.txt";
        private const string ITEM_TAGS_TEMPLATE_PATH = "Assets/Code/Data/Templates/ItemTags.txt";
        private const string TOOL_TEMPLATE_PATH = "Assets/Code/Data/Templates/Tool.txt";
        private const string TOOLS_TEMPLATE_PATH = "Assets/Code/Data/Templates/Tools.txt";
    
        private const string BLOCK_MODIFIERS_PATH = "Assets/Code/Data/Classes/BlockModifiers.ts";
        
        private const string ITEMS_BIN_PATH = "Assets/Code/Data/Bin/Items";
        private const string TIPS_BIN_PATH = "Assets/Code/Data/Bin/Misc/Tips.json";
        private const string CONFIG_BIN_PATH = "Assets/Code/Data/Bin/Config.json";
        private const string UPDATE_DATA_BIN_PATH = "Assets/Code/Data/Bin/UpdateData.json";

        private const string CONFIG_BUILD_PATH = "Assets/Code/Data/Build/Config.json";
        private const string ITEMS_BUILD_PATH = "Assets/Code/Data/Build/Items.ts";
        private const string BLOCKS_BUILD_PATH = "Assets/Code/Data/Build/Blocks.ts";
        private const string RECIPE_LISTS_BUILD_PATH = "Assets/Code/Data/Build/RecipeLists.ts";
        private const string MISC_DATA_BUILD_PATH = "Assets/Code/Data/Build/MiscData.ts";
        private const string GAME_INFO_BUILD_PATH = "Assets/Code/Data/Build/GameInfo.ts";
        private const string RAW_CHANGELOG_BUILD_PATH = "Assets/Code/Data/Build/Changelog.json";
        private const string ITEM_TAGS_BUILD_PATH = "Assets/Code/Data/Build/ItemTags.ts";
        private const string TOOL_TYPES_BUILD_PATH = "Assets/Code/Data/Build/ToolTypes.ts";
        private const string TOOLS_BUILD_PATH = "Assets/Code/Data/Build/Tools.ts";

        private const string CHANGELOG_PATH = "Assets/../Changelog.md";
        private const string UPDATE_INFO_PATH = "Assets/Code/Data/Build/info.txt";

        private const string DISCORD_WEBHOOK_URL =
            "https://discord.com/api/webhooks/1495193365271285902/8R3m3IT1O_wSc7pUu_6r3ZZBqbmA65nxVutJk6Ti2wlwzx_NtR7324VYR9zqlWHtqVGJ";
        
        
        [MenuItem("Industrio/Game/Update/Notify Discord")]
        private static void SendDiscordUpdate()
        {
            var payload = new DiscordPayload();
            payload.content = LoadFile(UPDATE_INFO_PATH);
            var jsonPayload = JsonUtility.ToJson(payload);
            var jsonBytes = Encoding.UTF8.GetBytes(jsonPayload);

            var request = new UnityWebRequest(DISCORD_WEBHOOK_URL, "POST");
            request.uploadHandler = new UploadHandlerRaw(jsonBytes);
            request.downloadHandler = new DownloadHandlerBuffer();
            request.SetRequestHeader("Content-Type", "application/json");

            // Send the request
            var operation = request.SendWebRequest();
            operation.completed += (asyncOp) =>
            {
                if (request.result != UnityWebRequest.Result.Success)
                {
                    Debug.LogError($"Error sending Discord message: {request.error}");
                }
                else
                {
                    Debug.Log("Message sent to Discord successfully!");
                }
            };
        }
        
        private static JObject LoadConfig()
        {
            var configContent = LoadFile(CONFIG_TEMPLATE_PATH);
            var config = JObject.Parse(configContent);

            var configBuildPath = Path.Combine(Application.dataPath, (CONFIG_BUILD_PATH).Replace("Assets/", ""));
            if (File.Exists(configBuildPath)) config = JObject.Parse(File.ReadAllText(configBuildPath));

            var binConfigContent = LoadFile(CONFIG_BIN_PATH);
            var binConfig = JObject.Parse(binConfigContent);

            foreach (var prop in binConfig.Properties()) config[prop.Name] = prop.Value;

            return config;
        }

        private static void SaveConfig(JObject config)
        {
            SaveFile(CONFIG_BUILD_PATH, config.ToString(Formatting.Indented));
        }

        [MenuItem("Industrio/Game/Update/Current")]
        public static void BuildCurrentUpdate()
        {
            Build();
            var config = LoadConfig();
            PushUpdateData(config);
        }
        
        [MenuItem("Industrio/Game/Update/Major")]
        public static void BuildMajorUpdate()
        {
            var config = LoadConfig();
            config["GameVersion"]!["Major"] = (int)config["GameVersion"]!["Major"]! + 1;
            SaveConfig(config);
            Build();
            config = LoadConfig();
            PushUpdateData(config);
        }
        
        [MenuItem("Industrio/Game/Update/Minor")]
        public static void BuildMinorUpdate()
        {
            var config = LoadConfig();
            config["GameVersion"]!["Minor"] = (int)config["GameVersion"]!["Minor"]! + 1;
            SaveConfig(config);
            Build();
            config = LoadConfig();
            PushUpdateData(config);
        }
        
        [MenuItem("Industrio/Game/Update/Hotfix")]
        public static void BuildHotfixUpdate()
        {
            var config = LoadConfig();
            config["GameVersion"]!["Hotfix"] = (int)config["GameVersion"]!["Hotfix"]! + 1;
            SaveConfig(config);
            Build();
            config = LoadConfig();
            PushUpdateData(config);
        }

        private static JObject LoadUpdateData(JObject config)
        {
            var updateDataContent = LoadFile(UPDATE_DATA_TEMPLATE_PATH);
            var updateData = JObject.Parse(updateDataContent);

            var updateDataBinPath = Path.Combine(Application.dataPath, (UPDATE_DATA_BIN_PATH).Replace("Assets/", ""));
            if (File.Exists(updateDataBinPath)) updateData = JObject.Parse(File.ReadAllText(updateDataBinPath));

            SaveFile(UPDATE_DATA_BIN_PATH, updateData.ToString(Formatting.Indented));

            updateData["Version"] = $"{config["GameName"]} v{config["GameVersion"]!["Major"]}.{config["GameVersion"]!["Minor"]}.{config["GameVersion"]!["Hotfix"]}:{config["GameVersion"]!["Build"]}";
            updateData["Date"] = DateTime.Now.ToString("MM/dd/yyyy");

            return updateData;
        }
        
        private static void SaveChangelog(JObject config, JObject raw)
        {
            var changelogContent = LoadFile(CHANGELOG_TEMPLATE_PATH);
            changelogContent = changelogContent.Replace("__name__", (string)config["GameName"]!);
            changelogContent = changelogContent.Replace("__updates__",
                string.Join("", raw["Updates"].Select(v => FillUpdateTemplate(CHANGES_TEMPLATE_PATH, (JObject)v))));
            SaveFile(CHANGELOG_PATH, changelogContent);
        }
        
        private static void PushUpdateData(JObject config)
        {
            var updateData = LoadUpdateData(config);
            
            var defaultUpdateData = LoadFile(UPDATE_DATA_TEMPLATE_PATH);
            SaveFile(UPDATE_DATA_BIN_PATH, defaultUpdateData);
            
            var changelogData = LoadRawChangelog(config);

            ((JArray)changelogData["Updates"]!).Insert(0, updateData);
            
            SaveFile(RAW_CHANGELOG_BUILD_PATH, changelogData.ToString(Formatting.Indented));
            
            SaveFile(UPDATE_INFO_PATH, FillUpdateTemplate(UPDATE_INFO_TEMPLATE_PATH, updateData));

            SaveChangelog(config, changelogData);
        }

        private static string FillUpdateTemplate(string templatePath, JObject updateData)
        {
            var infoTemplate = LoadFile(templatePath);
            infoTemplate = infoTemplate.Replace("__title__", (string)updateData["Title"]!);
            infoTemplate = infoTemplate.Replace("__description__", (string)updateData["Description"]!);
            infoTemplate = infoTemplate.Replace("__version__", (string)updateData["Version"]!);
            infoTemplate = infoTemplate.Replace("__date__", (string)updateData["Date"]!);
            infoTemplate = infoTemplate.Replace("__additions__",
                string.Join("", updateData["Added"]!.Select(v => $"\n- {v}")));
            infoTemplate = infoTemplate.Replace("__removals__",
                string.Join("", updateData["Removed"]!.Select(v => $"\n- {v}")));
            infoTemplate = infoTemplate.Replace("__changes__",
                string.Join("", updateData["Changed"]!.Select(v => $"\n- {v}")));
            infoTemplate = infoTemplate.Replace("__fixes__",
                string.Join("", updateData["Fixed"]!.Select(v => $"\n- {v}")));

            return infoTemplate;
        }
        
        private static JObject LoadRawChangelog(JObject config)
        {
            var updateDataContent = LoadFile(RAW_CHANGELOG_TEMPLATE_PATH);
            var updateData = JObject.Parse(updateDataContent);

            var updateDataBinPath = Path.Combine(Application.dataPath, (RAW_CHANGELOG_BUILD_PATH).Replace("Assets/", ""));
            if (File.Exists(updateDataBinPath)) updateData = JObject.Parse(File.ReadAllText(updateDataBinPath));

            return updateData;
        }

        [MenuItem("Industrio/Game/Build")]
        public static void Build()
        {
            var config = LoadConfig();
            config["GameVersion"]!["Build"] = (int)config["GameVersion"]!["Build"]! + 1;
            LoadUpdateData(config);

            var itemsPath = Path.Combine(Application.dataPath, ITEMS_BIN_PATH.Replace("Assets/", ""));

            var itemFiles = Directory.GetFiles(itemsPath, "*.json", SearchOption.AllDirectories);
            var itemDataList = new List<JObject>();
            
            var items = (JObject)config["Items"]!;
            var itemTags = (JObject)config["ItemTags"]!;
            var toolTypes = (JObject)config["ToolTypes"]!;
            
            var nextId = (int)config["NextID"]!;

            foreach (var file in itemFiles)
            {
                var json = File.ReadAllText(file);
                var item = JObject.Parse(json);
                var tags = (JArray?)item["tags"] ?? new JArray();

                if (item["systemName"] == null || item["systemName"]!.ToString() == "") item["systemName"] = Path.GetFileName(file).Replace(".json", "");
                
                if (item["limited"] != null)
                {
                    if (tags.ToList().Contains("Limited")) return;
                    tags.Add("Limited");
                }
                
                if (item["block"] != null)
                {
                    if (tags.ToList().Contains("Block")) return;
                    tags.Add("Block");
                }
                
                ((JArray?)item["block"]?["tools"])?.Each((tool) =>
                {
                    toolTypes[tool.ToString()] ??= nextId++;
                });
                
                if (item["tool"] != null)
                {
                    if (tags.ToList().Contains("Tool")) return;
                    tags.Add("Tool");
                }
                
                ((JArray?)item["tool"]?["types"])?.Each((tool) =>
                {
                    toolTypes[tool.ToString()] ??= nextId++;
                });
                
                if ((JArray?)item["recipes"] != null)
                {
                    if (tags.ToList().Contains("Craftable")) return;
                    tags.Add("Craftable");
                }
                
                items[item["systemName"]!.ToString()] ??= nextId++;

                item["id"] = items[item["systemName"]!.ToString()];
                
                tags.Each((tag) =>
                {
                    if (itemTags.ContainsKey(tag.ToString())) return;
                    itemTags[tag.ToString()] = nextId++;
                });

                item["tags"] = tags;
                itemDataList.Add(item);
            }

            config["NextID"] = nextId;
            config["ItemTags"] = itemTags;
            config["ToolTypes"] = toolTypes;

            BuildAll(config, itemDataList);

            SaveConfig(config);

            AssetDatabase.Refresh();
            Debug.Log("Build Complete!");
        }

        private static void BuildAll(JObject config, List<JObject> items)
        {
            var itemContent = new StringBuilder();
            var itemClasses = new List<string>();

            var blockContent = new StringBuilder();
            var blockClasses = new List<string>();
            
            var toolsContent = new StringBuilder();
            var toolClasses = new List<string>();

            var recipesByBench = new Dictionary<string, List<string>>();

            var recipeCount = 0;

            foreach (var item in items)
            {
                var sysName = (string)item["systemName"]!;
                
                itemContent.AppendLine(BuildItem(item));
                itemClasses.Add($"{sysName}");
                
                if (item["block"] != null)
                {
                    blockContent.AppendLine(BuildBlock(item));
                    blockClasses.Add(sysName);
                }
                
                if (item["tool"] != null)
                {
                    toolsContent.AppendLine(BuildTool(item));
                    toolClasses.Add(sysName);
                }
                
                if (item["recipes"] == null) continue;
                foreach (var recipe in item["recipes"]!)
                {
                    var benches = (JArray)recipe["benches"]!;
                    ((JObject)recipe).Remove("benches");
                    var dataText = Regex.Replace(recipe.ToString(), @"""(\w+)"":", "$1:").Replace("\n", "\n            ");
                    foreach (var bench in benches)
                    {
                        if (!recipesByBench.ContainsKey(bench.ToString())) recipesByBench[bench.ToString()] = new List<string>();
                        recipesByBench[bench.ToString()].Add($"this.AddRecipe({dataText});");
                    }
                    recipeCount++;
                }
            }

            var recipeContent = new StringBuilder();
            var recipeClasses = new List<string>();

            foreach (var bench in recipesByBench)
            {
                recipeContent.AppendLine(BuildRecipeList(items, bench.Key, bench.Value));
                recipeClasses.Add($"{bench.Key}");
            }
            
            var itemTagContent = new StringBuilder();
            var itemTagClasses = new List<string>();
            foreach (var itemTag in (JObject)config["ItemTags"]!)
            {
                itemTagContent.AppendLine(BuildDescriptor(ITEM_TAG_TEMPLATE_PATH, itemTag.Key, (int)itemTag.Value!));
                itemTagClasses.Add($"{itemTag.Key}");
            }
            
            var toolTypesContent = new StringBuilder();
            var toolTypeClasses = new List<string>();
            foreach (var toolType in (JObject)config["ToolTypes"]!)
            {
                toolTypesContent.AppendLine(BuildDescriptor(TOOL_TYPE_TEMPLATE_PATH, toolType.Key, (int)toolType.Value!));
                toolTypeClasses.Add($"{toolType.Key}");
            }


            if (recipeClasses.Any())
                FinishNamespaceTemplateFile(RECIPE_LISTS_BUILD_PATH, RECIPE_LISTS_TEMPLATE_PATH,
                    recipeContent.ToString(), recipeClasses);
            if (itemClasses.Any())
                FinishNamespaceTemplateFile(ITEMS_BUILD_PATH, ITEMS_TEMPLATE_PATH, itemContent.ToString(), itemClasses);
            if (blockClasses.Any())
                FinishBlockNamespaceFile(blockContent.ToString(), blockClasses);
            if (itemTagClasses.Any())
                FinishNamespaceTemplateFile(ITEM_TAGS_BUILD_PATH, ITEM_TAGS_TEMPLATE_PATH,
                    itemTagContent.ToString(), itemTagClasses);
            if (toolTypeClasses.Any())
                FinishNamespaceTemplateFile(TOOL_TYPES_BUILD_PATH, TOOL_TYPES_TEMPLATE_PATH,
                    toolTypesContent.ToString(), toolTypeClasses);
            if (toolClasses.Any())
                FinishNamespaceTemplateFile(TOOLS_BUILD_PATH, TOOLS_TEMPLATE_PATH,
                    toolsContent.ToString(), toolClasses);

            BuildMiscData(itemClasses.Count, blockClasses.Count, recipeClasses.Count, itemTagClasses.Count, toolTypeClasses.Count, toolClasses.Count, recipeCount);
            BuildGameInfo(config);
        }
        
        private static string BuildDescriptor(string templatePath, string systemName, int id)
        {
            var name = ObjectNames.NicifyVariableName(systemName);
            var result = LoadFile(templatePath);
            result = result.Replace("__systemName__", systemName);
            result = result.Replace("__name__", name);
            result = result.Replace("__id__", id.ToString());
            return result;
        }

        private static void BuildGameInfo(JObject config)
        {
            var result = LoadFile(GAME_INFO_TEMPLATE_PATH);

            result = result.Replace("__name__", (string)config["GameName"]!);
            result = result.Replace("__developId__", (string)config["DevelopGameId"]!);
            result = result.Replace("__releaseId__", (string)config["ReleaseGameId"]!);
            result = result.Replace("__majorV__", (string)config["GameVersion"]!["Major"]!);
            result = result.Replace("__minorV__", (string)config["GameVersion"]!["Minor"]!);
            result = result.Replace("__hotfixV__", (string)config["GameVersion"]!["Hotfix"]!);
            result = result.Replace("__buildV__", (string)config["GameVersion"]!["Build"]!);

            FinishTemplateFile(GAME_INFO_BUILD_PATH, result);
        }

        private static void BuildMiscData(int items, int blocks, int benches, int itemTags, int toolTypes, int tools, int recipes)
        {
            var result = LoadFile(MISC_DATA_TEMPLATE_PATH);
            var tipsContent = LoadFile(TIPS_BIN_PATH);
            var tips = JObject.Parse(tipsContent)["Tips"];

            result = result.Replace("__items__", items.ToString());
            result = result.Replace("__blocks__", blocks.ToString());
            result = result.Replace("__benches__", benches.ToString());
            result = result.Replace("__itemTags__", itemTags.ToString());
            result = result.Replace("__toolTypes__", toolTypes.ToString());
            result = result.Replace("__tools__", tools.ToString());
            result = result.Replace("__recipes__", recipes.ToString());
            result = result.Replace("__tips__",
                string.Join(", ", tips?.Select(v => $"\"{v}\"") ?? new List<string>()));

            FinishTemplateFile(MISC_DATA_BUILD_PATH, result);
        }

        private static string BuildRecipeList(List<JObject> items, string bench, List<string> recipes)
        {
            var result = LoadFile(RECIPE_LIST_TEMPLATE_PATH);
            var list = string.Join("\n            ", recipes);
            result = result.Replace("__systemName__", bench)
                .Replace("__id__", GetId(items, bench).ToString())
                .Replace("__RECIPES__", list);
            return result;
        }

        private static string BuildBlock(JObject item)
        {
            var result = LoadFile(BLOCK_TEMPLATE_PATH);

            var name = ObjectNames.NicifyVariableName((string)item["systemName"]!);

            result = result.Replace("__systemName__", (string)item["systemName"]!);
            result = result.Replace("__voxel__", (string?)item["block"]!["voxel"] == null || item["block"]!["voxel"]!.ToString() == "" ? (string)item["systemName"]! : item["block"]!["voxel"]!.ToString());
            result = result.Replace("__id__", item["id"]!.ToString());
            result = result.Replace("__name__", name);
            result = result.Replace("__health__", item["block"]!["health"]!.ToString());
            if ((bool?)item["block"]?["canRotate"] == null || !(bool)item["block"]!["canRotate"]!)
            {
                result = result.Replace("__canRotate__", "false");
            }
            else result = result.Replace("__canRotate__", "true");
            if ((bool?)item["block"]?["canPlaceUpsideDown"] == null || !(bool)item["block"]!["canPlaceUpsideDown"]!)
            {
                result = result.Replace("__canPlaceUpsideDown__", "false");
            }
            else result = result.Replace("__canPlaceUpsideDown__", "true");
            if ((bool?)item["block"]?["canPlaceOnSide"] == null || !(bool)item["block"]!["canPlaceOnSide"]!)
            {
                result = result.Replace("__canPlaceOnSide__", "false");
            }
            else result = result.Replace("__canPlaceOnSide__", "true");
            if ((bool?)item["block"]?["isSolidBlock"] == null || (bool)item["block"]!["isSolidBlock"]!)
            {
                result = result.Replace("__isSolid__", "true");
            }
            else result = result.Replace("__isSolid__", "false");

            if ((bool?)item["block"]?["isSupportBlock"] == null || (bool)item["block"]!["isSupportBlock"]!)
            {
                result = result.Replace("__isSupport__", "true");
            }
            else result = result.Replace("__isSupport__", "false");
            
            if ((string?)item["block"]?["description"] != null)
                result = result.Replace("__description__", (string)item["block"]!["description"]!);
            if (item["block"]?["tools"] != null)
                result = result.Replace("__tools__", string.Join(", ", item["block"]!["tools"]!.Select(v => $"ToolTypes.{v}")));

            if (item["block"]?["mods"] == null) result = result.Replace("__mods__", "");
            else
            {
                result = result.Replace("__mods__", string.Join("\n            ", item["block"]!["mods"]!.Select(v =>
                {
                    var dataText = Regex.Replace(v["data"]!.ToString(), @"""(\w+)"":", "$1:")
                        .Replace("\n", "\n            ");
                    return $"BlockModifiers.{v["name"]}(this, {dataText});";
                })));
            }
            
            

            return result;
        }

        private static string BuildItem(JObject item)
        {
            var result = LoadFile(ITEM_TEMPLATE_PATH);

            var name = ObjectNames.NicifyVariableName((string)item["systemName"]!);

            if (item["name"] != null && item["name"]!.ToString() != "") name = item["name"]!.ToString();
            result = result.Replace("__limited__", item["limited"] == null || item["limited"]!.ToString() == "" ? "" : $"\n        public readonly limited?: string = `{item["limited"]}`;");
            result = result.Replace("__systemName__", (string)item["systemName"]!);
            result = result.Replace("__id__", item["id"]!.ToString());
            result = result.Replace("__name__", name);
            if ((string?)item["description"] != null)
                result = result.Replace("__description__", (string)item["description"]!);
            if ((string?)item["tooltip"] != null) result = result.Replace("__tooltip__", (string)item["tooltip"]!);
            if (item["tags"] != null)
                result = result.Replace("__tags__", string.Join(", ", item["tags"]!.Select(v => $"ItemTags.{v}")));

            return result;
        }
        
        private static string BuildTool(JObject item)
        {
            var result = LoadFile(TOOL_TEMPLATE_PATH);

            result = result.Replace("__systemName__", (string)item["systemName"]!);
            result = result.Replace("__id__", item["id"]!.ToString());
            result = result.Replace("__damage__", item["tool"]!["damage"]!.ToString());
            result = result.Replace("__speed__", item["tool"]!["speed"]!.ToString());
            result = result.Replace("__types__", string.Join(", ", item["tool"]!["types"]!.Select(v => $"ToolTypes.{v}")));

            return result;
        }
        
        private static string FillNamespaceTemplateFile(string templatePath, string content,
            List<string> classes)
        {
            var template = LoadFile(templatePath);
            var output = template.Replace("__CONTENT__", content);
            output = output.Replace("__ALL__", string.Join(" | ", classes));
            return output.Replace("__ALL_MAP__", string.Join(",\n        ", classes.Select(n => $"[{n}, new {n}()]")));
        }

        private static void FinishNamespaceTemplateFile(string outPath, string templatePath, string content,
            List<string> classes)
        {
            FinishTemplateFile(outPath, FillNamespaceTemplateFile(templatePath, content, classes));
        }

        private static void FinishBlockNamespaceFile(string content, List<string> classes)
        {
            var output = FillNamespaceTemplateFile(BLOCKS_TEMPLATE_PATH, content, classes);
            output = output.Replace("__IF_VOXEL__", string.Join("\n        ", classes.Select(v => $"if (voxel === FromConstructor({v}).voxel) return FromConstructor({v});")));
            output = output.Replace("__MODIFIERS__", LoadPartialFile(BLOCK_MODIFIERS_PATH, "BlockModifiers"));
            FinishTemplateFile(BLOCKS_BUILD_PATH, output);
        }
        
        private static string LoadPartialFile(string path, string key) {
            var content = LoadFile(path);
            content = content.Split($"//#region {key}\n")[1];
            content = content.Split("\n//#endregion")[0];
            return content;
        }

        private static void FinishTemplateFile(string outPath, string content)
        {
            const string pattern = @"__.*?__";
            content = Regex.Replace(content, pattern, string.Empty);
            SaveFile(outPath, content);
        }

        private static int GetId(List<JObject> items, string sysName) =>
            (int)(items.FirstOrDefault(i => (string)i["systemName"]! == sysName)?["id"] ?? 0);

        private static string LoadFile(string path) =>
            File.ReadAllText(Path.Combine(Application.dataPath, path.Replace("Assets/", "")));

        private static void SaveFile(string path, string content) =>
            File.WriteAllText(Path.Combine(Application.dataPath, path.Replace("Assets/", "")), content);
    }
}
#endif
