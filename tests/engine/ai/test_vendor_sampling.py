from engine.ai import vendor_sampling as vs


def test_families_by_name_or_file():
    assert vs.family("Qwen3.8-27B-IQ3_S") == "qwen"
    assert vs.family("qwen3.5:9b") == "qwen"
    assert vs.family("bonsai25-ptq1", r"D:\models\Qwen3.8-27B-ByteShape.gguf") == "qwen"
    assert vs.family("QwQ-32B") == "qwen"
    assert vs.family("qwen2.5-7b") is None
    assert vs.family("DeepSeek-R1-Distill-Qwen-14B") == "deepseek-r1"
    assert vs.family("gemma-3-12b-it") == "gemma"
    assert vs.family("Nemotron-Cascade-2") == "nemotron"
    assert vs.family("llama-3.1-8b", "") is None


def test_defaults_per_mode():
    assert vs.defaults("qwen", thinking=True) == {
        "temperature": 0.6, "top_p": 0.95, "top_k": 20, "min_p": 0.0}
    assert vs.defaults("qwen", thinking=False)["top_p"] == 0.8
    assert vs.defaults("nemotron", thinking=False) == {}
    assert vs.defaults(None, thinking=True) == {}
    # A copy: changing it doesn't change the table.
    vs.defaults("qwen", thinking=True)["temperature"] = 0
    assert vs.defaults("qwen", thinking=True)["temperature"] == 0.6
