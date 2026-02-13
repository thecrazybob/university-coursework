/*
  ==============================================================================

    PlaylistComponent.cpp
    Created: 24 Feb 2024 5:15:27pm
    Author:  Mohammed Sohail

  ==============================================================================
*/

#include <JuceHeader.h>
#include "PlaylistComponent.h"
#include "DJAudioPlayer.h"

//==============================================================================
PlaylistComponent::PlaylistComponent(DJAudioPlayer* player1, DJAudioPlayer* player2, WaveformDisplay* waveformDisplay1, WaveformDisplay* waveformDisplay2)
{
    // Initialize DJAudioPlayer and WaveformDisplay
    this->player1 = player1;
    this->player2 = player2;

    this->waveformDisplay1 = waveformDisplay1;
    this->waveformDisplay2 = waveformDisplay2;

    // Initialize table component
    tableComponent.getHeader().addColumn("Left deck", 1, 100);
    tableComponent.getHeader().addColumn("Track title", 2, 300);
    tableComponent.getHeader().addColumn("Track duration", 3, 300);
    tableComponent.getHeader().addColumn("Right deck", 4, 100);
    tableComponent.setModel(this);
    addAndMakeVisible(tableComponent);

    // Upload button
    uploadButton.setButtonText("Upload file to playlist");
    uploadButton.setColour(juce::TextButton::buttonColourId, juce::Colour::fromRGB(221,50,179)); // pink
    uploadButton.onClick = [this] { onUploadButtonClicked(); };
    addAndMakeVisible(uploadButton);

    // Load existing tracks
    loadState();

    // Search box
    searchBox.setTextToShowWhenEmpty("Search tracks...", juce::Colour::fromRGB(251,41,253)); // pink
    searchBox.onTextChange = [this] { onSearchBoxTextChange(); };
    addAndMakeVisible(searchBox);
}

PlaylistComponent::~PlaylistComponent()
{
}

void PlaylistComponent::paint (juce::Graphics& g)
{
    g.fillAll (getLookAndFeel().findColour (juce::ResizableWindow::backgroundColourId));   // clear the background

    g.setColour (juce::Colours::grey);
    g.drawRect (getLocalBounds(), 1);   // draw an outline around the component

    // set table's bg
    tableComponent.setColour(juce::ListBox::backgroundColourId, juce::Colour::fromRGB(0,8,64)); // navy

    g.setColour (juce::Colours::white);
    g.setFont (14.0f);
    g.drawText ("PlaylistComponent", getLocalBounds(),
                juce::Justification::centred, true);   // draw some placeholder text
}

void PlaylistComponent::resized()
{
    searchBox.setBounds(0, 0, getWidth(), 30);
    tableComponent.setBounds(0, 30, getWidth(), getHeight() - 60);
    uploadButton.setBounds(0, getHeight() - 30, getWidth(), 30);
}

int PlaylistComponent::getNumRows()
{
    return searchBox.getText().isEmpty() ? trackTitles.size() : searchResults.size();
}

void PlaylistComponent::paintRowBackground (juce::Graphics& g, int rowNumber, int width, int height, bool rowIsSelected)
{
    if (rowIsSelected)
    {
        g.fillAll(juce::Colour::fromRGB(251,41,253)); // pink
    }
    else
    {
        g.fillAll(juce::Colour::fromRGB(66,22,210)); // purple
    }
}

void PlaylistComponent::paintCell (juce::Graphics& g, int rowNumber, int columnId, int width, int height, bool rowIsSelected)
{
    // Set the text color
    g.setColour(juce::Colours::white);

    // Print the track title
    if (columnId == 2) {
        auto& titles = searchBox.getText().isEmpty() ? trackTitles : searchResults;
        g.drawText(titles[rowNumber], 2, 0, width - 4, height, juce::Justification::centredLeft, true);
    }

    // Print the track duration
    else if (columnId == 3) {
        juce::File trackFile = directory.getChildFile(trackTitles[rowNumber]);
        std::unique_ptr<juce::AudioFormatReader> reader(juce::MP3AudioFormat().createReaderFor(new juce::FileInputStream(trackFile), true));

        if (reader.get() != nullptr) {
            auto duration = reader->lengthInSamples / reader->sampleRate;
            auto minutes = static_cast<int>(duration) / 60;
            auto seconds = static_cast<int>(duration) % 60;
            g.drawText(juce::String(minutes) + ":" + (seconds < 10 ? "0" : "") + juce::String(seconds), 2, 0, width - 4, height, juce::Justification::centredLeft, true);
        }
    }
}

Component *PlaylistComponent::refreshComponentForCell (int rowNumber, int columnId, bool isRowSelected, Component *existingComponentToUpdate)
{
    // Create a button to load the track to the left deck
    if (columnId == 1)
    {
        if (existingComponentToUpdate == nullptr)
        {
            TextButton *btn = new TextButton("Load");
            String id{std::to_string(rowNumber)};
            btn->setComponentID(id);
            btn->setName("left");
            btn->setColour(juce::TextButton::buttonColourId, juce::Colour::fromRGB(46,59,240)); // blue
            btn->addListener(this);

            existingComponentToUpdate = btn;
        }
    }
    // Create a button to load the track to the right deck
    else if (columnId == 4)
    {
        if (existingComponentToUpdate == nullptr)
        {
            TextButton *btn = new TextButton("Load");
            String id{std::to_string(rowNumber)};
            btn->setComponentID(id);
            btn->setName("right");
            btn->setColour(juce::TextButton::buttonColourId, juce::Colour::fromRGB(46,59,240)); // blue
            btn->addListener(this);

            existingComponentToUpdate = btn;
        }
    }

    return existingComponentToUpdate;
}

// Track load button click event
void PlaylistComponent::buttonClicked(Button *button)
{
    int id = std::stoi(button->getComponentID().toStdString());
    bool isLeftDeck = button->getName() == "left";

    // Load the track to the left deck
    if (isLeftDeck) {
        player1->loadURL(juce::URL{directory.getChildFile(trackTitles[id])});
        waveformDisplay1->loadURL(juce::URL{directory.getChildFile(trackTitles[id])});
    }
    // Load the track to the right deck
    else {
        player2->loadURL(juce::URL{directory.getChildFile(trackTitles[id])});
        waveformDisplay2->loadURL(juce::URL{directory.getChildFile(trackTitles[id])});
    }
}

// Upload button click event
void PlaylistComponent::onUploadButtonClicked() {
    // Show a file chooser dialog
    fChooser.launchAsync(juce::FileBrowserComponent::openMode | juce::FileBrowserComponent::canSelectFiles,
        [this](const juce::FileChooser& chooser)
        {
            juce::File result = chooser.getResult();

            // If a file is selected, add it to the playlist
            if (result.exists())
            {
                auto destination = directory.getChildFile(result.getFileName());
                // create destination directory if it doesn't exist
                if (!directory.exists()) {
                    directory.createDirectory();
                }
                // If a file with the same name already exists, suffix it
                int suffix = 1;
                while (destination.exists()) {
                    destination = directory.getChildFile(result.getFileNameWithoutExtension() + "_" + juce::String(suffix++) + result.getFileExtension());
                }
                result.copyFileTo(destination);
                trackTitles.push_back(destination.getFileName().toStdString());
                tableComponent.updateContent();
            }
        });
}

// Load the existing tracks from the directory
void PlaylistComponent::loadState() {
    if (directory.exists()) {
        for (auto file : directory.findChildFiles(juce::File::findFiles, false, "*.mp3")) {
            trackTitles.push_back(file.getFileName().toStdString());
        }
    }
}

// Search box text change event
void PlaylistComponent::onSearchBoxTextChange()
{
    searchResults.clear();

    std::string searchText = searchBox.getText().toStdString();
    std::transform(searchText.begin(), searchText.end(), searchText.begin(), ::tolower);

    for (const auto& title : trackTitles) {
        std::string lowerTitle = title;
        std::transform(lowerTitle.begin(), lowerTitle.end(), lowerTitle.begin(), ::tolower);

        if (lowerTitle.find(searchText) != std::string::npos) {
            searchResults.push_back(title);
        }
    }

    tableComponent.updateContent();
}
