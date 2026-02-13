/*
  ==============================================================================

    PlaylistComponent.h
    Created: 24 Feb 2024 5:15:27pm
    Author:  Mohammed Sohail

  ==============================================================================
*/

#pragma once

#include "../JuceLibraryCode/JuceHeader.h"
#include "DJAudioPlayer.h"
#include "DeckGUI.h"
#include <vector>
#include <string>

//==============================================================================
/*
*/
class PlaylistComponent  : public Component,
                        public TableListBoxModel,
                        public Button::Listener
{
public:
    PlaylistComponent(DJAudioPlayer* player1, DJAudioPlayer* player2, WaveformDisplay* waveformDisplay1, WaveformDisplay* waveformDisplay2);
    ~PlaylistComponent() override;

    void paint (juce::Graphics&) override;
    void resized() override;

    int getNumRows() override;

    void paintRowBackground (juce::Graphics& g, int rowNumber, int width, int height, bool rowIsSelected) override;

    void paintCell (juce::Graphics& g, int rowNumber, int columnId, int width, int height, bool rowIsSelected) override;

    Component* refreshComponentForCell (int rowNumber, int columnId, bool isRowSelected, Component* existingComponentToUpdate) override;

    void buttonClicked(Button* button) override;

    void loadState();

    void onSearchBoxTextChange();

    void onUploadButtonClicked();

private:
    TableListBox tableComponent;
    std::vector<std::string> trackTitles;

    TextEditor searchBox;
    std::vector<std::string> searchResults;

    TextButton uploadButton;
    FileChooser fChooser{"Select a track to upload"};

    DJAudioPlayer* player1;
    DJAudioPlayer* player2;

    WaveformDisplay* waveformDisplay1;
    WaveformDisplay* waveformDisplay2;

    File directory = File::getSpecialLocation(File::userDocumentsDirectory).getChildFile("otodecks");

    JUCE_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR (PlaylistComponent)
};
